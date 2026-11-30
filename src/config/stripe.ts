import Stripe from "stripe";
import { env } from "./env.js";

export const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export const stripePrices = {
  tutor: env.STRIPE_TUTOR_PRICE_ID,
  student: env.STRIPE_STUDENT_PRICE_ID,
} as const;
