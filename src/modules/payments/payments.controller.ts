
import type { RequestHandler } from "express";
import type Stripe from "stripe";

import { env } from "../../config/env.js";
import {
  requireStripe,
  requireStripeWebhookSecret,
} from "../../config/stripe.js";
import { AppError } from "../../utils/AppError.js";
import { paymentsService } from "./payments.service.js";

/**
 * Verify Stripe signature and process subscription events.
 */
export const stripeWebhook: RequestHandler = async (req, res) => {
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

  await paymentsService.processWebhookEvent(event);

  res.status(200).json({
    received: true,
    type: event.type,
  });
};

/**
 * Create a role-specific Stripe Subscription Checkout Session.
 */
export const createCheckout: RequestHandler = async (req, res) => {
  const user = req.auth;

  if (!user) {
    throw new AppError(401, "UNAUTHORIZED");
  }

  if (user.role !== "student" && user.role !== "tutor") {
    throw new AppError(
      403,
      "ONLY_STUDENT_AND_TUTOR_CAN_SUBSCRIBE",
    );
  }

  const session = await paymentsService.createCheckoutSession({
    userId: user.userId,
    email: user.email,
    role: user.role,
    successUrl:
      `${env.CLIENT_URL}/payment/success` +
      `?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${env.CLIENT_URL}/payment/cancel`,
  });

  if (!session.url) {
    throw new AppError(
      502,
      "STRIPE_CHECKOUT_URL_NOT_AVAILABLE",
    );
  }

  res.status(200).json({
    success: true,
    data: {
      sessionId: session.id,
      url: session.url,
    },
  });
};

/**
 * Verify a Checkout Session belongs to the authenticated user.
 */
export const verifyCheckoutSession: RequestHandler = async (
  req,
  res,
) => {
  const user = req.auth;

  if (!user) {
    throw new AppError(401, "UNAUTHORIZED");
  }

  const sessionId =
    typeof req.query.session_id === "string"
      ? req.query.session_id.trim()
      : "";

  if (!sessionId) {
    throw new AppError(400, "MISSING_CHECKOUT_SESSION_ID");
  }

  const stripe = requireStripe();

  const session =
    await stripe.checkout.sessions.retrieve(sessionId);

  if (
    session.client_reference_id !== user.userId ||
    session.metadata?.userId !== user.userId
  ) {
    throw new AppError(403, "CHECKOUT_SESSION_ACCESS_DENIED");
  }

  if (session.mode !== "subscription") {
    throw new AppError(400, "INVALID_CHECKOUT_SESSION_MODE");
  }

  const paid =
    session.status === "complete" &&
    (session.payment_status === "paid" ||
      session.payment_status === "no_payment_required");

  res.status(200).json({
    success: true,
    data: {
      paid,
      status: session.status,
      paymentStatus: session.payment_status,
    },
  });
};

/**
 * Return all payment transactions for Admin.
 */
export const listPayments: RequestHandler = async (_req, res) => {
  const payments = await paymentsService.list();

  res.status(200).json({
    success: true,
    results: payments.length,
    data: payments,
  });
};
