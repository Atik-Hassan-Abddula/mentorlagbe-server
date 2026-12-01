
import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import { verifyAdmin } from "../../middlewares/verifyAdmin.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { verifyTutor } from "../../middlewares/verifyTutor.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  approvalSchema,
  approveTuition,
  createTuition,
  createTuitionSchema,
  getTuition,
  listPendingTuitions,
  listTuitions,
  updateTuition,
  updateTuitionSchema,
} from "./tuitions.controller.js";

const router = Router();

// Public routes: Anyone can browse approved and active tuitions.
router.get("/", asyncHandler(listTuitions));

// Admin route: Get all pending tuition posts.
router.get(
  "/admin/pending",
  verifyToken,
  verifyAdmin,
  asyncHandler(listPendingTuitions),
);

router.get("/:id", asyncHandler(getTuition));

// Tutor routes: Only authenticated tutors can create and update tuitions.
router.post(
  "/",
  verifyToken,
  verifyTutor,
  validateBody(createTuitionSchema),
  asyncHandler(createTuition),
);

router.patch(
  "/:id",
  verifyToken,
  verifyTutor,
  validateBody(updateTuitionSchema),
  asyncHandler(updateTuition),
);

// Admin route: Approve or reject a tuition post.
router.patch(
  "/:id/approval",
  verifyToken,
  verifyAdmin,
  validateBody(approvalSchema),
  asyncHandler(approveTuition),
);

export default router;
