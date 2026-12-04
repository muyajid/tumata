import logger from "../configs/logger";
import { createError } from "../exceptions/error.exception";
import { AuthRequest } from "../utils/auth.util";
import { NextFunction, Response } from "express";
import { verifAuthToken } from "../utils/token.util";
import { UserRole } from "../modules/user/user.dto";
import { db } from "../configs/db.config";
import { departments, users } from "../db/schema";
import { eq } from "drizzle-orm";

export const authenticate = async (
  req: AuthRequest,
  _: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return next(createError(401, "Token autentikasi dibutuhkan"));
    }

    const verif = verifAuthToken(token);

    if (!verif) {
      return next(
        createError(401, "Token autentikasi salah atau sudah kadaluwarsa"),
      );
    }

    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        phone: users.phone,
        role: users.role,
        isActive: users.isActive,
        department: {
          id: departments.id,
          name: departments.name,
          code: departments.code,
        },
      })
      .from(users)
      .leftJoin(departments, eq(users.departmentId, departments.id))
      .where(eq(users.id, verif.id))
      .limit(1);

    if (!user) {
      return next(createError(401, "Sesi tidak valid. Silakan login kembali"));
    }

    if (!user.isActive) {
      return next(
        createError(
          403,
          "Akun anda telah di nonaktifkan. Hubungin administrator",
        ),
      );
    }

    req.user = user;
    logger.info(`Welcome ${user.username}`);

    next();
  } catch (err: any) {
    logger.error(err, "Error on auth middleware");
    return next(createError(401, "Token autentikasi tidak valid"));
  }
};

export const authorize = (...role: UserRole[]) => {
  return (req: AuthRequest, _: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return next(createError(401, "Sesi tidak valid. Silakan login kembali"));
    }

    const isAllowed = role.includes(user.role);

    if (!isAllowed) {
      logger.error(
        { username: user.username, role: user.role },
        "Access denied: insufficient permissions",
      );

      return next(createError(403, "Akses ditolak"));
    }

    next();
  };
};
