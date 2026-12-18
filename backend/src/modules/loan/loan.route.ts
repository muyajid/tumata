import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { postLoanSchema, rejectLoanSchema, returnLoanSchema } from "./loan.dto";
import {
  loanApprove,
  loanCancel,
  loanCreate,
  loanGet,
  loanGetById,
  loanGetUnitAvailable,
  loanHandOver,
  loanReject,
  loanReturn,
} from "./loan.controller";
import { validate } from "../../middlewares/validation.middleware";
import { importImage } from "../../middlewares/import.middleware";

const route = Router();

route.use(authenticate);


route.get("/unit-available", loanGetUnitAvailable);
route.post("/", validate(postLoanSchema), loanCreate);
route.get("/", loanGet);
route.get("/:id", loanGetById);
route.patch("/approve/:id", authorize("Admin"), loanApprove);
route.patch(
  "/reject/:id",
  authorize("Admin"),
  validate(rejectLoanSchema),
  loanReject,
);
route.patch("/handover/:id", authorize("Admin"), loanHandOver);
route.patch("/cancel/:id", authorize("User"), loanCancel);
route.patch(
  "/return/:id",
  authorize("Admin",),
  importImage.array("images"),
  validate(returnLoanSchema),
  loanReturn,
);

export default route;
