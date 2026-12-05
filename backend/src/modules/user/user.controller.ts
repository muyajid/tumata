import { Request, Response } from "express";
import { asyncHandler } from "../../exceptions/async-handler.exception";
import {
  activateUser,
  createUser,
  deactivateUser,
  exportUsers,
  getUsers,
  importUser,
  patchUserById,
} from "./user.service";
import { createError } from "../../exceptions/error.exception";
import { UserRole } from "./user.dto";
import { getUserPayload } from "../../utils/token.util";

export const userCreate = asyncHandler(async (req: Request, res: Response) => {
  const result = await createUser(req.body);

  return res.status(201).json({
    success: true,
    message: "User created succesfully",
    data: result,
  });
});

export const userGet = asyncHandler(async (req: Request, res: Response) => {
  const limit = Number(req.query.limit) || 10;
  const page = Number(req.query.page) || 1;
  const { search, role, departmentId } = req.query;
  const auth = getUserPayload(req);

  const result = await getUsers(
    {
      limit,
      page,
      search: search as string,
      role: role as UserRole,
      departmentId: departmentId as string,
    },
    auth,
  );
  return res.status(200).json({
    success: true,
    message: "User data retrivied successfully",
    data: result.data,
    pagination: result.pagination,
  });
});

export const userImport = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;

  if (!file || !file.buffer) {
    throw createError(400, "File data pengguna wajib di upload");
  }

  const result = await importUser(file.buffer);
  return res.status(201).json({
    success: true,
    message: "User data imported successfully",
    data: result,
  });
});

export const userExport = asyncHandler(async (req: Request, res: Response) => {
  const { role, departmentId } = req.query;

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="datapengguna.xlsx"',
  );

  const file = await exportUsers(
    role as UserRole | undefined,
    departmentId as string | undefined,
  );
  return res.send(file);
});

export const userPatch = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id;

  if (req.body.role !== undefined) {
    const currentUser = getUserPayload(req);
    if (currentUser.id === id)
      throw createError(403, "You cannot change your own role");
  }

  const result = await patchUserById({
    id,
    ...req.body,
  });
  return res.status(200).json({
    success: true,
    message: "Successfully updated",
    data: result,
  });
});

export const userSetStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const { isActive } = req.body;

    const current = getUserPayload(req);
    if (id === current.id) {
      throw createError(403, "You cannot change your own status");
    }

    const result = isActive ? await activateUser(id) : await deactivateUser(id);

    return res.status(200).json({
      success: true,
      message: `User successfully ${isActive ? "activated" : "deactivated"}`,
      data: result,
    });
  },
);
