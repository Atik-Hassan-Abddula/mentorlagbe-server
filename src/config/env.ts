import "dotenv/config";
import { z } from "zod";

/** Treat blank values in `.env` as unset instead of as invalid strings. */
const optionalEnvString = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : undefined;
  });

const envSchema = z
  .object({
    PORT: z.coerce.number().int().positive().default(5000),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    DB_NAME: z.string().min(1).default("mentorlagbe"),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
    BETTER_AUTH_URL: z.string().url(),
    JWT_SECRET: z
      .string()
      .min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_EXPIRES_IN: z.string().min(1),
    CLIENT_URL: z.string().url(),

    // Optional for local development; required in production.
    IMGBB_API_KEY: optionalEnvString,
    STRIPE_SECRET_KEY: optionalEnvString,
    STRIPE_WEBHOOK_SECRET: optionalEnvString,
    STRIPE_TUTOR_PRICE_ID: optionalEnvString,
    STRIPE_STUDENT_PRICE_ID: optionalEnvString,
  })
  .superRefine((val, ctx) => {
    if (val.NODE_ENV !== "production") return;

    const required: (keyof typeof val)[] = [
      "IMGBB_API_KEY",
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
      "STRIPE_TUTOR_PRICE_ID",
      "STRIPE_STUDENT_PRICE_ID",
    ];
    for (const key of required) {
      if (!val[key]) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is required in production`,
        });
      }
    }
  });

export const env = envSchema.parse(process.env);
export type Env = typeof env;
