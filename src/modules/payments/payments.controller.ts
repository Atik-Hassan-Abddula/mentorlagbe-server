
import type { RequestHandler } from "express";
import type Stripe from "stripe";
import {
  requireStripe,
  requireStripeWebhookSecret,
} from "../../config/stripe.js";
import { AppError, NotImplementedError } from "../../utils/AppError.js";
import { paymentsService } from "./payments.service.js";

/** Raw-body webhook: signature is verified before handling. */
export const stripeWebhook: RequestHandler = (req, res) => {
  const stripe = requireStripe();
  const webhookSecret = requireStripeWebhookSecret();

  const signature = req.header("stripe-signature");

  if (!signature) {
    throw new AppError(400, "MISSING_STRIPE_SIGNATURE");
  }

  if (!Buffer.isBuffer(req.body)) {
    throw new AppError(400, "RAW_BODY_REQUIRED");
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret,
    );
  } catch {
    throw new AppError(400, "INVALID_STRIPE_SIGNATURE");
  }

  // Payment webhook persistence will be implemented separately.
  res.json({
    received: true,
    type: event.type,
  });
};

/** Create a Stripe Checkout Session. */
export const createCheckout: RequestHandler = async (_req, _res) => {
  throw new NotImplementedError("Checkout session endpoint");
};

/** Return all payment transactions for Admin. */
export const listPayments: RequestHandler = async (_req, res) => {
  const payments = await paymentsService.list();

  res.json({
    success: true,
    results: payments.length,
    data: payments,
  });
};
