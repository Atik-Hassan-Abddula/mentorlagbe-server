
import type { ObjectId } from "mongodb";
import { APP_COLLECTIONS } from "../../config/collections.js";
import { getDb } from "../../config/db.js";

export type ApplicationStatus = "pending" | "accepted" | "rejected";

export interface ApplicationReview {
  rating: number;
  feedback: string;
  submittedAt: Date;
}

export interface ApplicationDoc {
  _id: ObjectId;

  // Tuition information
  tuitionId: ObjectId;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  tutorId: ObjectId;
  tutorEmail: string;

  // Student information
  studentId: ObjectId;
  studentName: string;
  studentEmail: string;
  studentPhone: string;

  // Application details
  preferredSchedule: string;
  studentNote?: string;

  // Application status and review
  status: ApplicationStatus;
  review?: ApplicationReview;

  // Timestamps
  appliedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const applicationsCollection = () =>
  getDb().collection<ApplicationDoc>(APP_COLLECTIONS.applications);
