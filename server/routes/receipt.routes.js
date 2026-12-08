import { authorizeRoles } from "../middleware/permission.middleware.js";
import { enforcePermissions } from "../middleware/enforcePermissions.middleware.js";
import { Router } from "express";
import {
  generateReceipt,
  listReceipts,
  getReceipt,
  listReceiptHistory,
  getReceiptStats,
  downloadReceipt,
  regenerateReceipt,
  resendReceipt,
  getReceiptSendLogs,
} from "../controllers/receipt.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  generateReceiptValidation,
  resendReceiptValidation,
  receiptIdParam,
  listReceiptsValidation,
  receiptLogsQuery,
} from "../validations/receipt.validation.js";

const router = Router();
const adminsOnly = authorizeRoles("super-admin", "admin");

// All receipt routes are admin-only (JWT protected).
router.use(protect, enforcePermissions);

// Static / action routes before the :id routes
router.get("/stats", asyncHandler(getReceiptStats));
router.get("/history", asyncHandler(listReceiptHistory));
router.post("/generate", adminsOnly, validate(generateReceiptValidation), asyncHandler(generateReceipt));
router.post("/:id/regenerate", adminsOnly, validate(receiptIdParam), asyncHandler(regenerateReceipt));
router.post("/:id/resend", adminsOnly, validate(resendReceiptValidation), asyncHandler(resendReceipt));
router.get("/:id/download", validate(receiptIdParam), asyncHandler(downloadReceipt));
router.get("/:id/logs", validate([...receiptIdParam, ...receiptLogsQuery]), asyncHandler(getReceiptSendLogs));

// CRUD
router.get("/", validate(listReceiptsValidation), asyncHandler(listReceipts));
router.get("/:id", validate(receiptIdParam), asyncHandler(getReceipt));

export default router;
