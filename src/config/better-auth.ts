
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { usersService } from "../modules/users/users.service.js";
import { AUTH_COLLECTIONS } from "./collections.js";
import { getDb } from "./db.js";
import { env } from "./env.js";

/**
 * Better Auth owns identity + sessions in `auth_*` collections.
 * The application `users` collection holds profile data and role; it is
 * linked by `authUserId` from the `user.create.after` hook below.
 *
 * Note: we do NOT enable Better Auth's JWT plugin because it would add a
 * `jwks` collection. Application JWTs are minted in /api/auth/token using
 * JWT_SECRET after a real Better Auth session is verified.
 */
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.CLIENT_URL],

  // Standalone MongoDB does not support transactions; pass `client` here only
  // when deploying against a replica set / sharded cluster.
  database: mongodbAdapter(getDb()),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },

  // Disable the email sign-in rate limit only during local development.
  // Keep Better Auth's rate limiting enabled in production.
  rateLimit: {
    customRules:
      process.env.NODE_ENV === "development"
        ? {
            "/sign-in/email": false,
          }
        : {},
  },

  user: { modelName: AUTH_COLLECTIONS.users },

  session: {
    modelName: AUTH_COLLECTIONS.sessions,
    cookieCache: { enabled: true, maxAge: 60 },
  },

  account: { modelName: AUTH_COLLECTIONS.accounts },
  verification: { modelName: AUTH_COLLECTIONS.verifications },

  advanced: {
    database: { joins: true },
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await usersService.ensureProfileFromAuthUser({
            authUserId: user.id,
            name: user.name,
            email: user.email,
            image: user.image ?? null,
          });
        },
      },
    },
  },
});
