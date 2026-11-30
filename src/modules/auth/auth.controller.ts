import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import { z } from "zod";
import { auth } from "../../config/better-auth.js";
import { signAccessToken } from "../../services/token.service.js";
import { AppError } from "../../utils/AppError.js";
import { usersService } from "../users/users.service.js";

export const signupSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.email(),
  password: z.string().min(8).max(128),
});

type SignupRole = "student" | "tutor";

/**
 * Role comes from the route, never from the request body, so a client cannot
 * self-assign `admin`. Better Auth performs the real credential creation.
 */
export function signupWithRole(role: SignupRole): RequestHandler {
  return async (req, res) => {
    const input = signupSchema.parse(req.body);

    const { headers, response } = await auth.api.signUpEmail({
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
      },
      headers: fromNodeHeaders(req.headers),
      returnHeaders: true,
    });

    const cookies = headers.getSetCookie();
    if (cookies.length > 0) res.setHeader("set-cookie", cookies);

    const authUserId = response.user.id;
    const profile = await usersService.setRole(authUserId, role);
    if (!profile) throw new AppError(404, "USER_PROFILE_NOT_FOUND");

    const token = signAccessToken({
      userId: profile._id.toString(),
      authUserId,
      role: profile.role,
      email: profile.email,
    });

    res.status(201).json({
      token,
      user: {
        id: profile._id.toString(),
        name: profile.name,
        email: profile.email,
        role: profile.role,
      },
    });
  };
}

/** Exchanges a valid Better Auth session cookie for an application JWT. */
export const issueToken: RequestHandler = async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) throw new AppError(401, "UNAUTHORIZED", "NO_ACTIVE_SESSION");

  const profile = await usersService.findByAuthUserId(session.user.id);
  if (!profile) throw new AppError(404, "USER_PROFILE_NOT_FOUND");

  const token = signAccessToken({
    userId: profile._id.toString(),
    authUserId: session.user.id,
    role: profile.role,
    email: profile.email,
  });

  res.json({
    token,
    user: {
      id: profile._id.toString(),
      name: profile.name,
      email: profile.email,
      role: profile.role,
    },
  });
};
