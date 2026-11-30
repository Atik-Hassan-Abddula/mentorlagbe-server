import { Router } from "express";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { createCheckout, listPayments } from "./payments.controller.js";

const router = Router();

// The webhook is mounted separately in app.ts so it can use express.raw().
router.post("/checkout", verifyToken, asyncHandler(createCheckout));
router.get("/", verifyToken, asyncHandler(listPayments));

export default router;
