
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

function getQueryString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : undefined;
}

function getQueryNumber(
  value: unknown,
  defaultValue: number,
): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return defaultValue;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) ? parsed : defaultValue;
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

// Public tuition listing with server-side pagination and filters.
export const listTuitions: RequestHandler = async (req, res) => {
  const result = await tuitionsService.list({
    subject: getQueryString(req.query.subject),
    classLevel: getQueryString(req.query.classLevel),
    mode: getQueryString(req.query.mode) as "Online" | "Offline" | undefined,
    location: getQueryString(req.query.location),
    search: getQueryString(req.query.search),
    page: getQueryNumber(req.query.page, 1),
    limit: getQueryNumber(req.query.limit, 10),
  });

  res.status(200).json({
    success: true,
    results: result.data.length,
    pagination: {
      currentPage: result.currentPage,
      totalPages: result.totalPages,
      totalItems: result.totalItems,
      limit: result.limit,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
    },
    data: result.data,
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

// Public: Get reviews for an approved and active tuition post.
export const getTuitionReviews: RequestHandler = async (req, res) => {
  const result = await tuitionsService.getReviews(getTuitionId(req.params));

  res.status(200).json({
    success: true,
    data: result,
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

// Tutor: Delete own tuition post.
export const deleteMyTuition: RequestHandler = async (req, res) => {
  await tuitionsService.deleteMine(
    getTuitionId(req.params),
    req.auth!.userId,
  );

  res.status(200).json({
    success: true,
    message: "Tuition and related applications deleted successfully.",
  });
};

// Admin: Delete any tuition post.
export const adminDeleteTuition: RequestHandler = async (req, res) => {
  await tuitionsService.deleteById(getTuitionId(req.params));

  res.status(200).json({
    success: true,
    message: "Tuition and related applications deleted successfully.",
  });
};
