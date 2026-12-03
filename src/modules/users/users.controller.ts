
import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import { usersService } from "./users.service.js";

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  image: z.union([z.url(), z.literal(""), z.null()]).optional(),
  phone: z.string().trim().max(20).optional(),
  bio: z.string().trim().max(500).optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["student", "tutor", "admin"]),
});

export const getMe: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "UNAUTHORIZED");

  const user = await usersService.findByAuthUserId(req.auth.authUserId);

  if (!user) {
    throw new AppError(404, "USER_PROFILE_NOT_FOUND");
  }

  res.json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    image: user.image ?? null,
    phone: user.phone ?? "",
    bio: user.bio ?? "",
    plan: user.plan ?? "free",
  });
};

export const updateProfile: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "UNAUTHORIZED");

  const input = updateProfileSchema.parse(req.body);

  if (Object.keys(input).length === 0) {
    throw new AppError(400, "NO_PROFILE_DATA_PROVIDED");
  }

  const user = await usersService.updateProfile(
    req.auth.authUserId,
    input,
  );

  if (!user) {
    throw new AppError(404, "USER_PROFILE_NOT_FOUND");
  }

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image ?? null,
      phone: user.phone ?? "",
      bio: user.bio ?? "",
      plan: user.plan ?? "free",
    },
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

export const updateUserRole: RequestHandler = async (req, res) => {
  if (!req.auth) throw new AppError(401, "UNAUTHORIZED");

  const { role } = updateUserRoleSchema.parse(req.body);

  const userId = Array.isArray(req.params.id)
    ? req.params.id[0]
    : req.params.id;

  if (!userId) {
    throw new AppError(400, "INVALID_USER_ID");
  }

  const targetUser = await usersService.findById(userId);

  if (!targetUser) {
    throw new AppError(404, "USER_NOT_FOUND");
  }

  // An admin cannot change their own role.
  if (targetUser._id.toString() === req.auth.userId) {
    throw new AppError(400, "CANNOT_CHANGE_OWN_ROLE");
  }

  // Prevent demoting the last administrator.
  if (targetUser.role === "admin" && role !== "admin") {
    const users = await usersService.list();

    const adminCount = users.filter(
      (user) => user.role === "admin",
    ).length;

    if (adminCount <= 1) {
      throw new AppError(400, "CANNOT_REMOVE_LAST_ADMIN");
    }
  }

  const updatedUser = await usersService.setRole(
    targetUser.authUserId,
    role,
  );

  if (!updatedUser) {
    throw new AppError(404, "USER_NOT_FOUND");
  }

  res.json({
    success: true,
    message: "User role updated successfully",
    data: {
      id: updatedUser._id.toString(),
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      plan: updatedUser.plan ?? "free",
    },
  });
};
