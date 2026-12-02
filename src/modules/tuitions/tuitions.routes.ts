
import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import { verifyAdmin } from "../../middlewares/verifyAdmin.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { verifyTutor } from "../../middlewares/verifyTutor.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  activeStatusSchema,
  approvalSchema,
  approveTuition,
  createTuition,
  createTuitionSchema,
  getTuition,
  listMyTuitions,
  listPendingTuitions,
  listTuitions,
  updateTuition,
  updateTuitionActiveStatus,
  updateTuitionSchema,
} from "./tuitions.controller.js";

const router = Router();

// Public: Browse approved and active tuition posts.
router.get("/", asyncHandler(listTuitions));

// Admin: Get all pending tuition posts.
router.get(
  "/admin/pending",
  verifyToken,
  verifyAdmin,
  asyncHandler(listPendingTuitions),
);

// Tutor: Get own tuition posts.
router.get(
  "/my-tuitions",
  verifyToken,
  verifyTutor,
  asyncHandler(listMyTuitions),
);

// Tutor: Create a tuition post.
router.post(
  "/",
  verifyToken,
  verifyTutor,
  validateBody(createTuitionSchema),
  asyncHandler(createTuition),
);

// Tutor: Update own tuition post.
router.patch(
  "/:id",
  verifyToken,
  verifyTutor,
  validateBody(updateTuitionSchema),
  asyncHandler(updateTuition),
);

// Tutor: Activate or deactivate own tuition post.
router.patch(
  "/:id/active",
  verifyToken,
  verifyTutor,
  validateBody(activeStatusSchema),
  asyncHandler(updateTuitionActiveStatus),
);

// Admin: Approve or reject a tuition post.
router.patch(
  "/:id/approval",
  verifyToken,
  verifyAdmin,
  validateBody(approvalSchema),
  asyncHandler(approveTuition),
);

// Public: Get one approved and active tuition post.
router.get("/:id", asyncHandler(getTuition));

export default router;
