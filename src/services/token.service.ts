import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AuthClaims, Role } from "../types/index.js";

const ROLES: readonly Role[] = ["student", "tutor", "admin"];

export function signAccessToken(
  claims: Omit<AuthClaims, "iat" | "exp">,
): string {
  return jwt.sign(claims, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string): AuthClaims {
  const payload = jwt.verify(token, env.JWT_SECRET);

  if (typeof payload === "string") {
    throw new Error("Unexpected JWT payload");
  }

  const role = payload.role as Role;
  if (!ROLES.includes(role)) {
    throw new Error("Invalid role in JWT");
  }

  return {
    userId: String(payload.userId),
    authUserId: String(payload.authUserId),
    role,
    email: String(payload.email),
  };
}
