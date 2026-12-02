
import { Router } from "express";
import { verifyAdmin } from "../../middlewares/verifyAdmin.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  createCheckout,
  listPayments,
} from "./payments.controller.js";

const router = Router();

// Create Stripe Checkout Session.
router.post("/checkout", verifyToken, asyncHandler(createCheckout));

// Only Admin can view all payment transactions.
router.get("/", verifyToken, verifyAdmin, asyncHandler(listPayments));

export default router;
