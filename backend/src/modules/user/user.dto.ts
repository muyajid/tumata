import Joi from "joi";

export type UserRole = "Super Admin" | "Admin" | "User";

export interface CreateUserReq {
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  departmentId?: string;
  department?: string;
}

export interface UserRes {
  id?: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive?: boolean;
  department: {
    id: string;
    name: string;
    code: string;
  } | null;
}

export interface GetUserReq {
  limit: number;
  page: number;
  search?: string;
  role?: UserRole;
  departmentId?: string;
}

export interface GetUserRes {
  data: UserRes[];
  pagination: {
    page: number;
    nextPage: number | null;
    limit: number;
    skip: number;
    total: number;
    totalPages: number;
  };
}
export interface SkippedUser {
  row: number;
  username: string;
  reason: string;
}

export interface ImportUserRes {
  totalData: number;
  created: number;
  skipped: number;
  skippedUsers: SkippedUser[];
}

export interface PatchUserReq {
  id: string;
  username?: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  departmentId?: string;
}

const userFields = {
  username: Joi.string().trim().min(3).max(100).required().messages({
    "string.base": "Username harus berupa teks",
    "string.empty": "Username tidak boleh kosong",
    "string.min": "Username minimal 3 karakter",
    "string.max": "Username maksimal 100 karakter",
    "any.required": "Username wajib diisi",
  }),

  email: Joi.string().trim().email().required().messages({
    "string.base": "Email harus berupa teks",
    "string.empty": "Email tidak boleh kosong",
    "string.email": "Email harus menggunakan format email yang valid",
    "any.required": "Email wajib diisi",
  }),

  phone: Joi.string()
    .trim()
    .pattern(/^(?:\+62|62|0)[0-9]{8,13}$/)
    .required()
    .messages({
      "string.base": "Nomor telepon harus berupa teks",
      "string.empty": "Nomor telepon tidak boleh kosong",
      "string.pattern.base":
        "Nomor telepon harus menggunakan format nomor telepon yang valid",
      "any.required": "Nomor telepon wajib diisi",
    }),

  role: Joi.string().valid("Super Admin", "Admin", "User").required().messages({
    "any.only": "Role harus Super Admin, Admin atau User",
    "string.empty": "Role tidak boleh kosong",
    "any.required": "Role wajib diisi",
  }),
};

export const postUserSchema = Joi.object({
  ...userFields,
  departmentId: Joi.when("role", {
    is: "Super Admin",
    then: Joi.forbidden().messages({
      "any.unknown": "Super Admin tidak boleh memiliki department",
    }),

    otherwise: Joi.when("role", {
      is: "Admin",
      then: Joi.string().uuid().required().messages({
        "string.empty": "Department wajib dipilih",
        "string.guid": "Department ID tidak valid",
        "any.required": "Department wajib diisi",
      }),

      otherwise: Joi.string().uuid().optional().messages({
        "string.guid": "Department ID tidak valid",
      }),
    }),
  }),
});

export const importUserSchema = Joi.object({
  ...userFields,
  department: Joi.when("role", {
    is: "Super Admin",
    then: Joi.string().trim().valid("").optional().messages({
      "any.only": "Super Admin tidak boleh memiliki department",
    }),

    otherwise: Joi.when("role", {
      is: "Admin",
      then: Joi.string().trim().required().messages({
        "string.empty": "Department wajib diisi",
        "any.required": "Department wajib diisi",
      }),

      otherwise: Joi.string().trim().allow("").optional(),
    }),
  }),
});

export const patchUserSchema = Joi.object({
  username: Joi.string().trim().min(3).max(100).messages({
    "string.base": "Username harus berupa teks",
    "string.empty": "Username tidak boleh kosong",
    "string.min": "Username minimal 3 karakter",
    "string.max": "Username maksimal 100 karakter",
  }),
  email: Joi.string().trim().email().messages({
    "string.base": "Email harus berupa teks",
    "string.empty": "Email tidak boleh kosong",
    "string.email": "Email harus menggunakan format email yang valid",
  }),
  phone: Joi.string()
    .trim()
    .pattern(/^(?:\+62|62|0)[0-9]{8,13}$/)
    .messages({
      "string.base": "Nomor telepon harus berupa teks",
      "string.empty": "Nomor telepon tidak boleh kosong",
      "string.pattern.base":
        "Nomor telepon harus menggunakan format nomor telepon yang valid",
    }),
  role: Joi.string().valid("Super Admin", "Admin", "User").messages({
    "any.only": "Role harus Super Admin, Admin atau User",
  }),
  departmentId: Joi.string().uuid().allow(null).optional().messages({
    "string.guid": "Department ID tidak valid",
  }),
});
