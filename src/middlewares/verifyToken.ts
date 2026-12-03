
import type { RequestHandler } from "express";
import { usersService } from "../modules/users/users.service.js";
import { verifyAccessToken } from "../services/token.service.js";

export const verifyToken: RequestHandler = async (req, res, next) => {
  const header = req.header("authorization");

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({
      error: "UNAUTHORIZED",
      message: "Missing Bearer token",
    });
    return;
  }

  try {
    const token = verifyAccessToken(header.slice(7).trim());

    const profile = await usersService.findByAuthUserId(
      token.authUserId,
    );

    if (!profile || profile._id.toString() !== token.userId) {
      res.status(401).json({
        error: "INVALID_TOKEN",
        message: "User profile not found or token is invalid",
      });
      return;
    }

    req.auth = {
      userId: profile._id.toString(),
      authUserId: profile.authUserId,
      role: profile.role,
      email: profile.email,
    };

    next();
  } catch (error) {
    next(error);
  }
};
