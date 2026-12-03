
import type { RequestHandler } from "express";
import type Stripe from "stripe";
import { env } from "../../config/env.js";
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

  // Event persistence and subscription updates will be implemented next.
  res.json({
    received: true,
    type: event.type,
  });
};

/** Create a role-specific Stripe Subscription Checkout Session. */
export const createCheckout: RequestHandler = async (req, res) => {
  const user = req.auth;

  if (!user) {
    throw new AppError(401, "UNAUTHORIZED");
  }

  if (user.role !== "student" && user.role !== "tutor") {
    throw new AppError(403, "ONLY_STUDENT_AND_TUTOR_CAN_SUBSCRIBE");
  }

  const session = await paymentsService.createCheckoutSession({
    userId: user.userId,
    email: user.email,
    role: user.role,
    successUrl:
      `${env.CLIENT_URL}/pricing?checkout=success` +
      `&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${env.CLIENT_URL}/pricing?checkout=cancelled`,
  });

  if (!session.url) {
    throw new AppError(502, "STRIPE_CHECKOUT_URL_NOT_AVAILABLE");
  }

  res.status(200).json({
    success: true,
    data: {
      sessionId: session.id,
      url: session.url,
    },
  });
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
