
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { usersService } from "../modules/users/users.service.js";
import { AUTH_COLLECTIONS } from "./collections.js";
import { getDb } from "./db.js";
import { env } from "./env.js";

/**
 * Better Auth owns identity + sessions in auth_* collections.
 * The application users collection stores profile data and app roles.
 */
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.CLIENT_URL],

  database: mongodbAdapter(getDb()),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },

  rateLimit: {
    customRules:
      process.env.NODE_ENV === "development"
        ? {
            "/sign-in/email": false,
          }
        : {},
  },

  user: {
    modelName: AUTH_COLLECTIONS.users,
  },

  session: {
    modelName: AUTH_COLLECTIONS.sessions,
    cookieCache: {
      enabled: true,
      maxAge: 60,
    },
  },

  account: {
    modelName: AUTH_COLLECTIONS.accounts,
  },

  verification: {
    modelName: AUTH_COLLECTIONS.verifications,
  },

  advanced: {
    database: {
      joins: true,
    },
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },

  // Better Auth Admin Plugin.
  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
  ],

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
