import {
  and,
  eq,
  gte,
  inArray,
  lte,
  sql,
  count,
  desc,
  or,
  ilike,
  lt,
  notExists,
} from "drizzle-orm";
import { db } from "../../configs/db.config";
import logger from "../../configs/logger";
import {
  departments,
  items,
  loanCounters,
  loans,
  locations,
  returnImages,
  units,
  users,
} from "../../db/schema";
import { createError } from "../../exceptions/error.exception";
import {
  CreateLoanReq,
  CreateLoanRes,
  GetLoanReq,
  GetLoanRes,
  GetUnitAvailableReq,
  LoanActionReq,
  LoanActionRes,
  LoanRes,
  ReturnLoanRes,
} from "./loan.dto";
import { alias } from "drizzle-orm/pg-core";
import { resolveLoanStatus, validateLoanDate } from "../../utils/loan.util";
import {
  buildImageURL,
  createImage,
  deleteImage,
} from "../image/image.service";
import { AuthUser } from "../../utils/auth.util";

const createLoanCode = async (tx: any): Promise<string> => {
  const year = new Date().getFullYear();

  const [counter] = await tx
    .insert(loanCounters)
    .values({
      year,
      lastNumber: 1,
    })
    .onConflictDoUpdate({
      target: loanCounters.year,
      set: {
        lastNumber: sql`${loanCounters.lastNumber} + 1`,
      },
    })
    .returning();

  const number = String(counter.lastNumber).padStart(5, "0");
  return `PJM.${year}.${number}`;
};

const assertUnitUsable = async (tx: any, id: string, departmentId?: string) => {
  const [unit] = await tx
    .select({
      id: units.id,
      isArchived: units.isArchived,
      status: units.status,
      departmentId: items.departmentId,
    })
    .from(units)
    .innerJoin(items, eq(units.itemId, items.id))
    .where(eq(units.id, id))
    .for("update");

  if (!unit) throw createError(404, "Unit tidak ditemukan");

  if (departmentId && unit.departmentId !== departmentId) {
    throw createError(404, "Unit tidak tersedia di department mu");
  }

  if (unit.isArchived) throw createError(400, "Unit sudah diarsipkan");

  if (unit.status !== "Tersedia") {
    throw createError(400, "Unit sedang tidak tersedia");
  }

  return unit;
};

const assertUnitNotBorrowed = async (tx: any, unitId: string) => {
  const [stillBorrowed] = await tx
    .select({
      code: loans.code,
      username: users.username,
      returnDate: loans.returnDate,
    })
    .from(loans)
    .innerJoin(users, eq(loans.userId, users.id))
    .where(and(eq(loans.unitId, unitId), eq(loans.status, "Dipinjam")))
    .limit(1);

  if (stillBorrowed) {
    throw createError(409, "Unit masih dipinjam dan belum dikembalikan", {
      code: stillBorrowed.code,
      username: stillBorrowed.username,
      returnDate: stillBorrowed.returnDate.toISOString(),
    });
  }
};

export const createLoan = async (
  py: CreateLoanReq,
  auth: AuthUser,
): Promise<CreateLoanRes> => {
  try {
    const { dateBorrowed, dateReturned } = validateLoanDate(
      py.borrowedDate,
      py.returnDate,
    );

    const isAdmin = auth.role === "Admin";

    if (isAdmin && !auth.department?.id) {
      throw createError(403, "Admin tidak memiliki department");
    }

    const loan = await db.transaction(async (tx) => {
      await assertUnitUsable(
        tx,
        py.unitId,
        isAdmin ? auth.department!.id : undefined,
      );

      const conflict = await tx.query.loans.findFirst({
        where: and(
          eq(loans.unitId, py.unitId),
          inArray(loans.status, ["Menunggu", "Dipinjam", "Disetujui"]),
          lte(loans.borrowedDate, dateReturned),
          gte(loans.returnDate, dateBorrowed),
        ),
      });

      if (conflict) {
        throw createError(400, "Unit tidak tersedia pada waktu tersebut");
      }
      if (isAdmin) await assertUnitNotBorrowed(tx, py.unitId);

      const code = await createLoanCode(tx);
      const now = new Date();

      const [created] = await tx
        .insert(loans)
        .values({
          code,
          userId: py.userId,
          unitId: py.unitId,
          purpose: py.purpose,
          borrowedDate: dateBorrowed,
          returnDate: dateReturned,
          status: isAdmin ? "Dipinjam" : "Menunggu",
          handedOverBy: isAdmin ? auth.id : undefined,
          handedOverAt: isAdmin ? now : undefined,
          reviewedBy: isAdmin ? auth.id : undefined,
          reviewedAt: isAdmin ? now : undefined,
        })
        .returning({ code: loans.code, status: loans.status });

      return created;
    });

    if (!isAdmin) logger.info(`Sending notif to admin`);

    return loan;
  } catch (err) {
    logger.error(err, "Create loan error");
    throw err;
  }
};

const loanAccessCondition = (auth: AuthUser) => {
  switch (auth.role) {
    case "Super Admin":
      return undefined;
    case "Admin":
      if (!auth.department?.id) {
        throw createError(403, "Admin tidak memiliki department");
      }
      return eq(items.departmentId, auth.department.id);
    default:
      return eq(loans.userId, auth.id);
  }
};

export const getLoans = async (
  py: GetLoanReq,
  auth: AuthUser,
): Promise<GetLoanRes> => {
  try {
    const { limit, page, search, dateType, dateFrom, dateTo } = py;
    const skip = (page - 1) * limit;

    const dateColom =
      dateType == "return" ? loans.returnDate : loans.borrowedDate;
    const dateCondition = and(
      dateFrom ? gte(dateColom, new Date(dateFrom)) : undefined,

      dateTo
        ? lt(dateColom, new Date(new Date(dateTo).getTime() + 86400000))
        : undefined,
    );

    const whereCondition = and(
      search
        ? or(
            ilike(loans.code, `%${search}%`),
            ilike(users.username, `%${search}%`),
            ilike(items.name, `%${search}%`),
          )
        : undefined,
      loanAccessCondition(auth),
      dateCondition,
    );

    const [rows, totalData] = await Promise.all([
      db
        .select({
          id: loans.id,
          code: loans.code,

          user: {
            username: users.username,
            phone: users.phone,
            email: users.email,
          },

          unitCode: units.code,
          itemName: items.name,

          borrowedDate: loans.borrowedDate,
          returnDate: loans.returnDate,

          status: loans.status,
          createdAt: loans.createdAt,
        })
        .from(loans)
        .innerJoin(users, eq(loans.userId, users.id))
        .innerJoin(units, eq(loans.unitId, units.id))
        .innerJoin(items, eq(units.itemId, items.id))
        .where(whereCondition)
        .orderBy(desc(loans.createdAt))
        .limit(limit)
        .offset(skip),
      db
        .select({
          total: count(),
        })
        .from(loans)
        .innerJoin(users, eq(loans.userId, users.id))
        .innerJoin(units, eq(loans.unitId, units.id))
        .innerJoin(items, eq(units.itemId, items.id))
        .where(whereCondition),
    ]);

    const data: LoanRes[] = rows.map((i) => ({
      id: i.id,
      code: i.code,

      user: i.user,
      unitCode: i.unitCode,
      itemName: i.itemName,

      borrowedDate: i.borrowedDate.toISOString(),
      returnDate: i.returnDate.toISOString(),
      status: resolveLoanStatus(i.status, i.returnDate),

      createdAt: i.createdAt.toISOString(),
    }));

    const total = totalData[0].total;
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        nextPage: page < totalPages ? page + 1 : null,
        limit,
        skip,
        total,
        totalPages,
      },
    };
  } catch (err) {
    logger.error(err, "Get loans error");
    throw err;
  }
};

export const getLoanById = async (
  id: string,
  auth: AuthUser,
): Promise<LoanRes> => {
  try {
    const reviewedByUser = alias(users, "reviewedByUser");
    const handedOverByUser = alias(users, "handedOverByUser");
    const returnCheckedByUser = alias(users, "returnCheckedByUser");
    const userDepartment = alias(departments, "userDepartment");

    const [loanRow, images] = await Promise.all([
      db
        .select({
          id: loans.id,
          code: loans.code,

          user: {
            username: users.username,
            phone: users.phone,
            email: users.email,
            departmentName: userDepartment.name,
          },

          unitCode: units.code,
          unitImgUrl: units.imgUrl,
          itemName: items.name,
          locationName: locations.name,
          departmentName: departments.name,

          borrowedDate: loans.borrowedDate,
          returnDate: loans.returnDate,
          actualReturnDate: loans.actualReturnDate,

          purpose: loans.purpose,

          reviewedBy: reviewedByUser.username,
          reviewedAt: loans.reviewedAt,

          handedOverBy: handedOverByUser.username,
          handedOverAt: loans.handedOverAt,

          returnCheckedBy: returnCheckedByUser.username,
          returnCheckedAt: loans.returnCheckedAt,
          returnNote: loans.returnNote,

          rejectedReason: loans.rejectedReason,

          status: loans.status,
          createdAt: loans.createdAt,
          updatedAt: loans.updatedAt,
        })
        .from(loans)
        .innerJoin(users, eq(loans.userId, users.id))
        .leftJoin(userDepartment, eq(users.departmentId, userDepartment.id))
        .innerJoin(units, eq(loans.unitId, units.id))
        .innerJoin(items, eq(units.itemId, items.id))
        .innerJoin(locations, eq(items.locationId, locations.id))
        .innerJoin(departments, eq(locations.departmentId, departments.id))
        .leftJoin(reviewedByUser, eq(loans.reviewedBy, reviewedByUser.id))
        .leftJoin(handedOverByUser, eq(loans.handedOverBy, handedOverByUser.id))
        .leftJoin(
          returnCheckedByUser,
          eq(loans.returnCheckedBy, returnCheckedByUser.id),
        )
        .where(and(eq(loans.id, id), loanAccessCondition(auth)))
        .limit(1),
      db
        .select({ imgUrl: returnImages.imgUrl })
        .from(returnImages)
        .where(eq(returnImages.loanId, id)),
    ]);

    const loan = loanRow[0];

    if (!loan) {
      throw createError(404, "Peminjaman tidak ditemukan");
    }

    return {
      ...loan,
      unitImgUrl: buildImageURL(loan.unitImgUrl),
      borrowedDate: loan.borrowedDate.toISOString(),
      returnDate: loan.returnDate.toISOString(),
      actualReturnDate: loan.actualReturnDate?.toISOString() ?? null,
      reviewedAt: loan.reviewedAt?.toISOString() ?? null,
      handedOverAt: loan.handedOverAt?.toISOString() ?? null,
      returnCheckedAt: loan.returnCheckedAt?.toISOString() ?? null,
      rejectedReason: loan.rejectedReason ?? null,
      returnImages: images.map((image) => buildImageURL(image.imgUrl)!),
      createdAt: loan.createdAt.toISOString(),
      updatedAt: loan.updatedAt.toISOString(),
      status: resolveLoanStatus(loan.status, loan.returnDate),
    };
  } catch (err) {
    logger.error(err, "Get loan by id error");
    throw err;
  }
};

const getLoanForUpdate = async (tx: any, id: string, auth: AuthUser) => {
  const [loan] = await tx
    .select({
      status: loans.status,
      unitId: loans.unitId,
      userId: loans.userId,
      departmentId: items.departmentId,
    })
    .from(loans)
    .innerJoin(units, eq(loans.unitId, units.id))
    .innerJoin(items, eq(units.itemId, items.id))
    .where(eq(loans.id, id))
    .for("update");

  if (
    !loan ||
    (auth.role === "Admin" && loan.departmentId !== auth.department?.id)
  ) {
    throw createError(404, "Peminjaman tidak ditemukan");
  }

  return loan;
};

export const approveLoanById = async (
  py: LoanActionReq,
): Promise<LoanActionRes> => {
  try {
    const result = await db.transaction(async (tx) => {
      const loan = await getLoanForUpdate(tx, py.id, py.auth);

      if (loan.status !== "Menunggu") {
        throw createError(
          400,
          "Hanya pengajuan berstatus Menunggu yang dapat disetujui",
        );
      }

      await assertUnitUsable(tx, loan.unitId);
      const [updated] = await tx
        .update(loans)
        .set({
          status: "Disetujui",
          reviewedBy: py.auth.id,
          reviewedAt: new Date(),
        })
        .where(eq(loans.id, py.id))
        .returning({
          code: loans.code,
          status: loans.status,
          userId: loans.userId,
        });
      return updated;
    });
    logger.info(`Pengajuan disetujui notif dikirim ke user ${result.userId}`);
    return { code: result.code, status: result.status };
  } catch (err) {
    logger.error(err, "Approve loan by id error");
    throw err;
  }
};

export const rejectLoanById = async (
  py: LoanActionReq,
  reason: string,
): Promise<LoanActionRes> => {
  try {
    const result = await db.transaction(async (tx) => {
      const loan = await getLoanForUpdate(tx, py.id, py.auth);

      if (loan.status !== "Menunggu") {
        throw createError(
          400,
          "Hanya pengajuan berstatus Menunggu yang dapat ditolak",
        );
      }
      const [updated] = await tx
        .update(loans)
        .set({
          status: "Ditolak",
          reviewedBy: py.auth.id,
          reviewedAt: new Date(),
          rejectedReason: reason,
        })
        .where(eq(loans.id, py.id))
        .returning({
          code: loans.code,
          status: loans.status,
          userId: loans.userId,
        });
      return updated;
    });
    logger.info(`Pengajuan ditolak notif dikirim ke user ${result.userId}`);
    return { code: result.code, status: result.status };
  } catch (err) {
    logger.error(err, "Reject loan by id error");
    throw err;
  }
};

export const handOverLoanById = async (
  py: LoanActionReq,
): Promise<LoanActionRes> => {
  try {
    const result = await db.transaction(async (tx) => {
      const loan = await getLoanForUpdate(tx, py.id, py.auth);

      if (loan.status !== "Disetujui") {
        throw createError(
          400,
          "Hanya peminjaman berstatus Disetujui yang dapat diserahkan",
        );
      }

      await assertUnitUsable(tx, loan.unitId);
      await assertUnitNotBorrowed(tx, loan.unitId);

      const [updated] = await tx
        .update(loans)
        .set({
          status: "Dipinjam",
          handedOverBy: py.auth.id,
          handedOverAt: new Date(),
        })
        .where(eq(loans.id, py.id))
        .returning({
          code: loans.code,
          status: loans.status,
          userId: loans.userId,
        });

      return updated;
    });

    logger.info(`Barang diserahkan, notif dikirim ke user ${result.userId}`);
    return { code: result.code, status: result.status };
  } catch (err) {
    logger.error(err, "Hand over loan by id error");
    throw err;
  }
};

export const cancelLoanById = async (
  loanId: string,
  userId: string,
): Promise<LoanActionRes> => {
  try {
    return await db.transaction(async (tx) => {
      const [loan] = await tx
        .select({
          status: loans.status,
          userId: loans.userId,
        })
        .from(loans)
        .where(eq(loans.id, loanId))
        .for("update");

      if (!loan) throw createError(404, "Peminjaman tidak ditemukan");
      if (loan.userId !== userId) {
        throw createError(404, "Peminjaman tidak ditemukan");
      }

      if (loan.status !== "Menunggu") {
        throw createError(
          400,
          "Hanya pengajuan berstatus Menunggu yang dapat dibatalkan",
        );
      }

      const [updated] = await tx
        .update(loans)
        .set({ status: "Dibatalkan" })
        .where(eq(loans.id, loanId))
        .returning({
          code: loans.code,
          status: loans.status,
        });

      return updated;
    });
  } catch (err) {
    logger.error(err, "Cancel loan by id error");
    throw err;
  }
};

export const returnLoanById = async (
  id: string,
  auth: AuthUser,
  images: Buffer[],
  note?: string,
): Promise<ReturnLoanRes> => {
  try {
    const result = await db.transaction(async (tx) => {
      const loan = await getLoanForUpdate(tx, id, auth);

      if (loan.status !== "Dipinjam") {
        throw createError(
          400,
          "Hanya peminjaman berstatus Dipinjam yang dapat dikonfirmasi pengembaliannya",
        );
      }

      const imageUrls = await Promise.all(
        images.map((img) => createImage(img)),
      );

      try {
        const [updated] = await tx
          .update(loans)
          .set({
            status: "Dikembalikan",
            actualReturnDate: new Date(),
            returnCheckedBy: auth.id,
            returnCheckedAt: new Date(),
            returnNote: note
          })
          .where(eq(loans.id, id))
          .returning({
            code: loans.code,
            status: loans.status,
          });

        await tx.insert(returnImages).values(
          imageUrls.map((imgUrl) => ({
            loanId: id,
            imgUrl,
          })),
        );

        return { ...updated, imageUrls };
      } catch (err) {
        await Promise.all(
          imageUrls.map((url) =>
            deleteImage(url).catch((cleanupErr) =>
              logger.error(
                { err: cleanupErr, url },
                "Cleanup return image error",
              ),
            ),
          ),
        );
        throw err;
      }
    });

    return {
      code: result.code,
      status: result.status,
      images: result.imageUrls.map((url) => buildImageURL(url)!),
    };
  } catch (err) {
    logger.error(err, "Confirm return by id error");
    throw err;
  }
};

export const getUnitAvailable = async (py: GetUnitAvailableReq) => {
  try {
    const { dateBorrowed, dateReturned } = validateLoanDate(
      py.borrowedDate,
      py.returnDate,
    );

    const conflict = db
      .select({ id: loans.id })
      .from(loans)
      .where(
        and(
          eq(loans.unitId, units.id),
          inArray(loans.status, ["Menunggu", "Disetujui", "Dipinjam"]),
          lte(loans.borrowedDate, dateReturned),
          gte(loans.returnDate, dateBorrowed),
        ),
      );
    const rows = await db
      .select({
        id: units.id,
        code: units.code,
        imgUrl: units.imgUrl,
        status: units.status,
      })
      .from(units)
      .where(
        and(
          eq(units.itemId, py.itemId),
          eq(units.status, "Tersedia"),
          eq(units.isArchived, false),
          notExists(conflict),
        ),
      );

    return rows.map((i) => ({
      ...i,
      imgUrl: buildImageURL(i.imgUrl),
    }));
  } catch (err) {
    logger.error(err, "Get unit available error");
    throw err;
  }
};