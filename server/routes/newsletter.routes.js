import { enforcePermissions } from "../middleware/enforcePermissions.middleware.js";
import { Router } from "express";
import {
  subscribe,
  unsubscribe,
  requestUnsubscribe,
  listSubscribers,
  deleteSubscriber,
  exportCsv,
} from "../controllers/newsletter.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/permission.middleware.js";
import asyncHandler from "../utils/asyncHandler.js";
import { newsletterValidation } from "../validations/crud.validation.js";
import { validate } from "../middleware/validate.middleware.js";
import { formLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

// PUBLIC
router.post("/", formLimiter, validate(newsletterValidation), asyncHandler(subscribe));
router.post("/unsubscribe", formLimiter, asyncHandler(unsubscribe));
router.post("/unsubscribe/request", formLimiter, validate(newsletterValidation), asyncHandler(requestUnsubscribe));

// ADMIN
router.use("/admin", protect, enforcePermissions);
router.get("/admin", asyncHandler(listSubscribers));
router.get("/admin/export", asyncHandler(exportCsv));
router.delete("/admin/:id", requirePermission("delete"), asyncHandler(deleteSubscriber));

export default router;