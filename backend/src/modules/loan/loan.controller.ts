import { asyncHandler } from "../../exceptions/async-handler.exception";
import { Request, Response } from "express";
import { getUserPayload } from "../../utils/token.util";
import { createError } from "../../exceptions/error.exception";
import {
  approveLoanById,
  cancelLoanById,
  createLoan,
  getLoanById,
  getLoans,
  getUnitAvailable,
  handOverLoanById,
  rejectLoanById,
  returnLoanById,
} from "./loan.service";

export const loanCreate = asyncHandler(async (req: Request, res: Response) => {
  const auth = getUserPayload(req);

  const isUser = auth.role === "User";
  if (!isUser && !req.body.userId) {
    throw createError(400, "Id pengguna yang ingin meminjam dibutuhkan");
  }

  const userId = isUser ? auth.id : req.body.userId;

  const result = await createLoan({ ...req.body, userId }, auth);
  return res.status(201).json({
    success: true,
    message: "Loan created successfully",
    data: result,
  });
});

export const loanGet = asyncHandler(async (req: Request, res: Response) => {
  const limit = Number(req.query.limit) || 10;
  const page = Number(req.query.page) || 1;
  const { search, dateType, dateFrom, dateTo } = req.query;
  const user = getUserPayload(req);

  const result = await getLoans(
    {
      limit,
      page,
      search: search as string,
      dateType: dateType as string,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
    },
    user,
  );
  return res.status(200).json({
    success: true,
    message: "Loan retrivied successfully",
    data: result.data,
    pagination: result.pagination,
  });
});

export const loanGetById = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const user = getUserPayload(req);

  const result = await getLoanById(id, user);
  return res.status(200).json({
    success: true,
    message: "Loan retrivied successfully",
    data: result,
  });
});

export const loanApprove = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const auth = getUserPayload(req);

  const result = await approveLoanById({ id, auth });
  return res.status(200).json({
    success: true,
    message: "Loan approved successfully",
    data: result,
  });
});

export const loanReject = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const auth = getUserPayload(req);

  const result = await rejectLoanById({ id, auth }, req.body.reason);
  return res.status(200).json({
    success: true,
    message: "Loan rejected successfully",
    data: result,
  });
});

export const loanHandOver = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const auth = getUserPayload(req);

    const result = await handOverLoanById({ id, auth });
    return res.status(200).json({
      success: true,
      message: "Unit has been handed ove",
      data: result,
    });
  },
);

export const loanCancel = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const user = getUserPayload(req);

  const result = await cancelLoanById(id, user.id);
  return res.status(200).json({
    success: true,
    message: "Loan successfully canceled",
    data: result,
  });
});

export const loanReturn = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const auth = getUserPayload(req);

  const files = req.files as Express.Multer.File[] | undefined;

  if (!files || files.length === 0) {
    throw createError(400, "Foto kondisi barang wajib diunggah");
  }
  if (files.length > 3) {
    throw createError(400, "Foto kondisi barang maksimal 3");
  }

  const images = files.map((f) => f.buffer);
  const { note } = req.body;

  const result = await returnLoanById(id, auth, images, note);

  return res.status(200).json({
    success: true,
    message: "Return confirmed successfully",
    data: result,
  });
});

export const loanGetUnitAvailable = asyncHandler(
  async (req: Request, res: Response) => {
    const { itemId, borrowedDate, returnDate } = req.query;

    const result = await getUnitAvailable({
      itemId: itemId as string,
      borrowedDate: borrowedDate as string,
      returnDate: returnDate as string,
    });

    return res.status(200).json({
      success: true,
      message: "Unit available retrivied succesfully",
      data: result,
    });
  },
);
