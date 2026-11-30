import type { RequestHandler } from "express";
import { z } from "zod";
import { tuitionsService } from "./tuitions.service.js";

export const createTuitionSchema = z.object({
  title: z.string().min(3),
  subject: z.string().min(2),
  description: z.string().min(10),
  budget: z.number().positive(),
});

export const createTuition: RequestHandler = async (_req, _res) => {
  await tuitionsService.create({});
};

export const listTuitions: RequestHandler = async (_req, _res) => {
  await tuitionsService.list({});
};

export const getTuition: RequestHandler = async (_req, _res) => {
  await tuitionsService.findById("");
};

export const updateTuition: RequestHandler = async (_req, _res) => {
  await tuitionsService.update("", {});
};
