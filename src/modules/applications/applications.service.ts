
import { ObjectId } from "mongodb";
import { AppError } from "../../utils/AppError.js";
import { usersCollection } from "../users/users.model.js";
import { tuitionsCollection } from "../tuitions/tuitions.model.js";
import {
  applicationsCollection,
  type ApplicationDoc,
  type ApplicationStatus,
} from "./applications.model.js";

interface CreateApplicationInput {
  tuitionId: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote?: string;
}

interface SubmitReviewInput {
  rating: number;
  feedback: string;
}

interface ApplicationAuth {
  userId: string;
  email: string;
}

interface ListApplicationsInput {
  userId: string;
  role: "student" | "tutor" | "admin";
}

export const applicationsService = {
  // Student: Create a new tuition application.
  async create(
    input: CreateApplicationInput,
    auth: ApplicationAuth,
  ): Promise<ApplicationDoc> {
    if (
      !ObjectId.isValid(auth.userId) ||
      !ObjectId.isValid(input.tuitionId)
    ) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const studentId = new ObjectId(auth.userId);
    const tuitionId = new ObjectId(input.tuitionId);

    const student = await usersCollection().findOne({
      _id: studentId,
    });

    if (!student || student.role !== "student") {
      throw new AppError(
        403,
        "Only students can apply for tuition",
        "STUDENT_ONLY",
      );
    }

    const tuition = await tuitionsCollection().findOne({
      _id: tuitionId,
      approvalStatus: "approved",
      isActive: true,
    });

    if (!tuition) {
      throw new AppError(
        404,
        "Approved tuition not found",
        "TUITION_NOT_FOUND",
      );
    }

    const existingApplication = await applicationsCollection().findOne({
      tuitionId,
      studentId,
    });

    if (existingApplication) {
      throw new AppError(
        409,
        "You have already applied for this tuition",
        "DUPLICATE_APPLICATION",
      );
    }

    const now = new Date();

    const application: ApplicationDoc = {
      _id: new ObjectId(),

      tuitionId: tuition._id,
      tuitionTitle: tuition.title,
      subject: tuition.subject,
      monthlyFee: tuition.monthlyFee,
      tutorId: tuition.tutorId,
      tutorEmail: tuition.tutorEmail,

      studentId,
      studentName: student.name,
      studentEmail: student.email,
      studentPhone: input.studentPhone,

      preferredSchedule: input.preferredSchedule,
      ...(input.studentNote
        ? { studentNote: input.studentNote }
        : {}),

      status: "pending",
      appliedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    await applicationsCollection().insertOne(application);

    return application;
  },

  // Student: List own applications.
  // Tutor: List applications for own tuition posts.
  // Admin: List all applications.
  async list(
    input: ListApplicationsInput,
  ): Promise<ApplicationDoc[]> {
    if (!ObjectId.isValid(input.userId)) {
      throw new AppError(400, "Invalid user ID", "INVALID_USER_ID");
    }

    const userId = new ObjectId(input.userId);

    let query: Record<string, unknown>;

    if (input.role === "student") {
      query = { studentId: userId };
    } else if (input.role === "tutor") {
      query = { tutorId: userId };
    } else {
      query = {};
    }

    return applicationsCollection()
      .find(query)
      .sort({ appliedAt: -1 })
      .toArray();
  },

  // Tutor: Accept or reject an application for their own tuition.
  async setStatus(
    id: string,
    status: ApplicationStatus,
    auth: { userId: string },
  ): Promise<ApplicationDoc> {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(auth.userId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const applicationId = new ObjectId(id);
    const tutorId = new ObjectId(auth.userId);

    const updated = await applicationsCollection().findOneAndUpdate(
      {
        _id: applicationId,
        tutorId,
      },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
      },
    );

    if (!updated) {
      throw new AppError(
        404,
        "Application not found or you are not the owner",
        "APPLICATION_NOT_FOUND",
      );
    }

    return updated;
  },

  // Student: Submit a review for an accepted application.
  async submitReview(
    id: string,
    input: SubmitReviewInput,
    auth: { userId: string },
  ): Promise<ApplicationDoc> {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(auth.userId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const applicationId = new ObjectId(id);
    const studentId = new ObjectId(auth.userId);

    const review = {
      rating: input.rating,
      feedback: input.feedback.trim(),
      submittedAt: new Date(),
    };

    const updated = await applicationsCollection().findOneAndUpdate(
      {
        _id: applicationId,
        studentId,
        status: "accepted",
        review: { $exists: false },
      },
      {
        $set: {
          review,
          updatedAt: new Date(),
        },
      },
      {
        returnDocument: "after",
      },
    );

    if (!updated) {
      const application = await applicationsCollection().findOne({
        _id: applicationId,
        studentId,
      });

      if (!application) {
        throw new AppError(
          404,
          "Application not found or you are not the owner",
          "APPLICATION_NOT_FOUND",
        );
      }

      if (application.status !== "accepted") {
        throw new AppError(
          403,
          "Only accepted applications can submit reviews",
          "APPLICATION_NOT_ACCEPTED",
        );
      }

      if (application.review) {
        throw new AppError(
          409,
          "You have already reviewed this application",
          "REVIEW_ALREADY_EXISTS",
        );
      }

      throw new AppError(
        409,
        "Unable to submit review. Please try again.",
        "REVIEW_SUBMISSION_FAILED",
      );
    }

    return updated;
  },

  // Student: Delete own pending application only.
  async deletePending(
    id: string,
    studentId: string,
  ): Promise<void> {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(studentId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const result = await applicationsCollection().deleteOne({
      _id: new ObjectId(id),
      studentId: new ObjectId(studentId),
      status: "pending",
    });

    if (result.deletedCount === 0) {
      throw new AppError(
        404,
        "Pending application not found or you are not the owner",
        "APPLICATION_NOT_FOUND",
      );
    }
  },
};
