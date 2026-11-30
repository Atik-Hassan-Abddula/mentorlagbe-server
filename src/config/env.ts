import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  DB_NAME: z.string().min(1).default("mentorlagbe"),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().url(),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().min(1),
  IMGBB_API_KEY: z.string().min(1, "IMGBB_API_KEY is required"),
  STRIPE_SECRET_KEY: z.string().min(1, "STRIPE_SECRET_KEY is required"),
  STRIPE_WEBHOOK_SECRET: z.string().min(1, "STRIPE_WEBHOOK_SECRET is required"),
  STRIPE_TUTOR_PRICE_ID: z.string().min(1, "STRIPE_TUTOR_PRICE_ID is required"),
  STRIPE_STUDENT_PRICE_ID: z.string().min(1, "STRIPE_STUDENT_PRICE_ID is required"),
  CLIENT_URL: z.string().url(),
});

export const env = envSchema.parse(process.env);
export type Env = typeof env;
