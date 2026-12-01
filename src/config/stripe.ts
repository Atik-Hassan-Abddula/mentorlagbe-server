import Stripe from "stripe";
import { AppError } from "../utils/AppError.js";
import { env } from "./env.js";

/**
 * Stripe client — `null` when STRIPE_SECRET_KEY is not configured
 * (expected during local development without Stripe credentials).
 */
export const stripe: Stripe | null = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

export interface StripePrices {
  readonly tutor?: string;
  readonly student?: string;
}

/**
 * Stripe price IDs — keys are absent when the corresponding env var is not
 * set (local dev without Stripe).
 */
export const stripePrices: StripePrices = {
  ...(env.STRIPE_TUTOR_PRICE_ID ? { tutor: env.STRIPE_TUTOR_PRICE_ID } : {}),
  ...(env.STRIPE_STUDENT_PRICE_ID
    ? { student: env.STRIPE_STUDENT_PRICE_ID }
    : {}),
};

export function requireStripe(): Stripe {
  if (!stripe) {
    throw new AppError(
      503,
      "Stripe is not configured",
      "STRIPE_NOT_CONFIGURED",
    );
  }
  return stripe;
}

export function requireStripePrice(priceId: keyof StripePrices): string {
  const price = stripePrices[priceId];
  if (!price) {
    throw new AppError(
      503,
      `Stripe price "${priceId}" is not configured`,
      "STRIPE_PRICE_NOT_CONFIGURED",
    );
  }
  return price;
}

export function requireStripeWebhookSecret(): string {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    throw new AppError(
      503,
      "STRIPE_WEBHOOK_SECRET is not configured",
      "STRIPE_WEBHOOK_SECRET_NOT_CONFIGURED",
    );
  }
  return env.STRIPE_WEBHOOK_SECRET;
}
