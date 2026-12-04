
import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import { applicationsService } from "./applications.service.js";

function getApplicationId(
  params: Record<string, string | string[]>,
): string {
  const id = params.id;

  if (typeof id !== "string" || !id) {
    throw new AppError(
      400,
      "Invalid application ID",
      "INVALID_APPLICATION_ID",
    );
  }

  return id;
}

export const createApplicationSchema = z.object({
  tuitionId: z.string().min(1),
  studentPhone: z.string().min(7).max(20),
  preferredSchedule: z.string().min(2).max(200),
  studentNote: z.string().max(1000).optional(),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
});

// Student: Submit a review for an accepted application.
export const submitReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  feedback: z.string().trim().min(5).max(1000),
});

// Student: Apply for a tuition.
export const createApplication: RequestHandler = async (req, res) => {
  const application = await applicationsService.create(
    req.body,
    {
      userId: req.auth!.userId,
      email: req.auth!.email,
    },
  );

  res.status(201).json({
    success: true,
    message: "Application submitted successfully.",
    data: application,
  });
};

// Student: View own applications.
// Tutor: View applications for own tuition posts.
export const listApplications: RequestHandler = async (req, res) => {
  const applications = await applicationsService.list({
    userId: req.auth!.userId,
    role: req.auth!.role,
  });

  res.status(200).json({
    success: true,
    results: applications.length,
    data: applications,
  });
};

// Tutor: Accept or reject an application.
export const updateApplicationStatus: RequestHandler = async (req, res) => {
  const application = await applicationsService.setStatus(
    getApplicationId(req.params),
    req.body.status,
    { userId: req.auth!.userId },
  );

  res.status(200).json({
    success: true,
    message: `Application ${req.body.status} successfully.`,
    data: application,
  });
};

// Student: Submit a review for an accepted application.
export const submitApplicationReview: RequestHandler = async (req, res) => {
  const application = await applicationsService.submitReview(
    getApplicationId(req.params),
    req.body,
    { userId: req.auth!.userId },
  );

  res.status(201).json({
    success: true,
    message: "Review submitted successfully.",
    data: application,
  });
};

// Student: Delete own pending application.
export const deleteApplication: RequestHandler = async (req, res) => {
  await applicationsService.deletePending(
    getApplicationId(req.params),
    req.auth!.userId,
  );

  res.status(200).json({
    success: true,
    message: "Pending application deleted successfully.",
  });
};
