import type { RequestHandler } from "express";
import { z } from "zod";
import { applicationsService } from "./applications.service.js";

export const createApplicationSchema = z.object({
  tuitionId: z.string().min(1),
  coverLetter: z.string().min(20),
});

export const createApplication: RequestHandler = async (_req, _res) => {
  await applicationsService.create({});
};

export const listApplications: RequestHandler = async (_req, _res) => {
  await applicationsService.list({});
};

export const updateApplicationStatus: RequestHandler = async (_req, _res) => {
  await applicationsService.setStatus("", "");
};
