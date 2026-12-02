
import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError.js";
import { usersService } from "./users.service.js";

export const getMe: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "UNAUTHORIZED");

  const user = await usersService.findByAuthUserId(req.auth.authUserId);
  if (!user) throw new AppError(404, "USER_PROFILE_NOT_FOUND");

  res.json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    image: user.image ?? null,
    plan: user.plan ?? "free",
  });
};

export const listUsers: RequestHandler = async (_req, res) => {
  const users = await usersService.list();

  res.json(
    users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      plan: user.plan ?? "free",
    })),
  );
};
