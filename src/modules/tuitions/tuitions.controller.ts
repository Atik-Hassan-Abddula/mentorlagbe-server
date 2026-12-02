
import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import { tuitionsService } from "./tuitions.service.js";

function getTuitionId(params: Record<string, string | string[]>): string {
  const id = params.id;

  if (typeof id !== "string" || !id) {
    throw new AppError(400, "Invalid tuition ID", "INVALID_TUITION_ID");
  }

  return id;
}

export const createTuitionSchema = z.object({
  title: z.string().min(3),
  subject: z.string().min(2),
  classLevel: z.string().min(1),
  mode: z.enum(["Online", "Offline"]),
  location: z.string().min(2),
  monthlyFee: z.number().positive(),
  daysPerWeek: z.number().int().min(1).max(7),
  bannerImage: z.string().url().optional(),
  description: z.string().min(10),
});

export const updateTuitionSchema = createTuitionSchema.partial();

export const approvalSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

export const activeStatusSchema = z.object({
  isActive: z.boolean(),
});

// Create a new tuition post.
export const createTuition: RequestHandler = async (req, res) => {
  const tuition = await tuitionsService.create(req.body, {
    userId: req.auth!.userId,
    email: req.auth!.email,
  });

  res.status(201).json({
    success: true,
    message: "Tuition created successfully. Waiting for admin approval.",
    data: tuition,
  });
};

// Public tuition listing.
export const listTuitions: RequestHandler = async (req, res) => {
  const tuitions = await tuitionsService.list({
    subject: req.query.subject as string | undefined,
    classLevel: req.query.classLevel as string | undefined,
    mode: req.query.mode as "Online" | "Offline" | undefined,
    location: req.query.location as string | undefined,
    search: req.query.search as string | undefined,
  });

  res.status(200).json({
    success: true,
    results: tuitions.length,
    data: tuitions,
  });
};

// Admin: List all pending tuition posts.
export const listPendingTuitions: RequestHandler = async (_req, res) => {
  const tuitions = await tuitionsService.listPending();

  res.status(200).json({
    success: true,
    results: tuitions.length,
    data: tuitions,
  });
};

// Tutor: List all of the logged-in tutor's tuition posts.
export const listMyTuitions: RequestHandler = async (req, res) => {
  const tuitions = await tuitionsService.listMine(req.auth!.userId);

  res.status(200).json({
    success: true,
    results: tuitions.length,
    data: tuitions,
  });
};

// Get one approved tuition post.
export const getTuition: RequestHandler = async (req, res) => {
  const tuition = await tuitionsService.findById(getTuitionId(req.params));

  res.status(200).json({
    success: true,
    data: tuition,
  });
};

// Update a tutor's own tuition post.
export const updateTuition: RequestHandler = async (req, res) => {
  const tuition = await tuitionsService.update(
    getTuitionId(req.params),
    req.body,
    { userId: req.auth!.userId },
  );

  res.status(200).json({
    success: true,
    message: "Tuition updated successfully. Waiting for admin approval.",
    data: tuition,
  });
};

// Tutor: Activate or deactivate own tuition post.
export const updateTuitionActiveStatus: RequestHandler = async (req, res) => {
  const tuition = await tuitionsService.setActive(
    getTuitionId(req.params),
    req.body.isActive,
    req.auth!.userId,
  );

  res.status(200).json({
    success: true,
    message: `Tuition ${req.body.isActive ? "activated" : "deactivated"} successfully.`,
    data: tuition,
  });
};

// Admin: Approve or reject a tuition post.
export const approveTuition: RequestHandler = async (req, res) => {
  const tuition = await tuitionsService.setApprovalStatus(
    getTuitionId(req.params),
    req.body.status,
  );

  res.status(200).json({
    success: true,
    message: `Tuition ${req.body.status} successfully.`,
    data: tuition,
  });
};
