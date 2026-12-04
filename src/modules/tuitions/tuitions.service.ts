
import { ObjectId } from "mongodb";
import { AppError } from "../../utils/AppError.js";
import { usersCollection } from "../users/users.model.js";
import { applicationsCollection } from "../applications/applications.model.js";
import {
  tuitionsCollection,
  type TuitionApprovalStatus,
  type TuitionDoc,
  type TuitionMode,
} from "./tuitions.model.js";

interface CreateTuitionInput {
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  bannerImage?: string;
  description: string;
}

interface TuitionListFilters {
  subject?: string;
  classLevel?: string;
  mode?: TuitionMode;
  location?: string;
  search?: string;
  page?: number;
  limit?: number;
}

interface TuitionListResult {
  data: TuitionDoc[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export const tuitionsService = {
  // Create a new tuition post by a tutor.
  async create(
    input: CreateTuitionInput,
    auth: { userId: string; email: string },
  ): Promise<TuitionDoc> {
    if (!ObjectId.isValid(auth.userId)) {
      throw new AppError(400, "Invalid user ID", "INVALID_USER_ID");
    }

    const userId = new ObjectId(auth.userId);
    const user = await usersCollection().findOne({ _id: userId });

    if (!user) {
      throw new AppError(404, "Tutor profile not found", "USER_NOT_FOUND");
    }

    const plan = user.plan ?? "free";

    if (plan === "free") {
      const existingCount = await tuitionsCollection().countDocuments({
        tutorId: userId,
      });

      if (existingCount >= 2) {
        throw new AppError(
          403,
          "Free plan allows only 2 tuition posts. Upgrade to Pro for unlimited posts.",
          "FREE_PLAN_LIMIT",
        );
      }
    }

    const now = new Date();

    const tuition: TuitionDoc = {
      _id: new ObjectId(),
      tutorId: userId,
      ...input,
      tutorName: user.name,
      tutorEmail: auth.email,
      approvalStatus: "pending",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await tuitionsCollection().insertOne(tuition);

    return tuition;
  },

  // List approved and active tuition posts with server-side pagination.
  async list(
    filters: TuitionListFilters = {},
  ): Promise<TuitionListResult> {
    const query: Record<string, unknown> = {
      approvalStatus: "approved",
      isActive: true,
    };

    if (filters.subject) {
      query.subject = {
        $regex: filters.subject,
        $options: "i",
      };
    }

    if (filters.classLevel) {
      query.classLevel = filters.classLevel;
    }

    if (filters.mode) {
      query.mode = filters.mode;
    }

    if (filters.location) {
      query.location = {
        $regex: filters.location,
        $options: "i",
      };
    }

    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: "i" } },
        { subject: { $regex: filters.search, $options: "i" } },
        { description: { $regex: filters.search, $options: "i" } },
      ];
    }

    const currentPage = Math.max(
      1,
      Math.floor(filters.page ?? 1),
    );

    const limit = Math.min(
      50,
      Math.max(1, Math.floor(filters.limit ?? 10)),
    );

    const skip = (currentPage - 1) * limit;

    const collection = tuitionsCollection();

    const [data, totalItems] = await Promise.all([
      collection
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),

      collection.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data,
      totalItems,
      currentPage,
      totalPages,
      limit,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1 && totalPages > 0,
    };
  },

  // List pending tuition posts for admin review.
  async listPending(): Promise<TuitionDoc[]> {
    return tuitionsCollection()
      .find({
        approvalStatus: "pending",
        isActive: true,
      })
      .sort({ createdAt: -1 })
      .toArray();
  },

  // List all tuition posts belonging to the logged-in tutor.
  async listMine(tutorId: string): Promise<TuitionDoc[]> {
    if (!ObjectId.isValid(tutorId)) {
      throw new AppError(400, "Invalid tutor ID", "INVALID_TUTOR_ID");
    }

    return tuitionsCollection()
      .find({ tutorId: new ObjectId(tutorId) })
      .sort({ createdAt: -1 })
      .toArray();
  },

  // Find one approved and active tuition post.
  async findById(id: string): Promise<TuitionDoc> {
    if (!ObjectId.isValid(id)) {
      throw new AppError(400, "Invalid tuition ID", "INVALID_TUITION_ID");
    }

    const tuition = await tuitionsCollection().findOne({
      _id: new ObjectId(id),
      approvalStatus: "approved",
      isActive: true,
    });

    if (!tuition) {
      throw new AppError(404, "Tuition not found", "TUITION_NOT_FOUND");
    }

    return tuition;
  },

  // Get public reviews for an approved and active tuition post.
  async getReviews(tuitionId: string) {
    if (!ObjectId.isValid(tuitionId)) {
      throw new AppError(400, "Invalid tuition ID", "INVALID_TUITION_ID");
    }

    const id = new ObjectId(tuitionId);

    // Ensure the tuition exists and is publicly available.
    const tuition = await tuitionsCollection().findOne({
      _id: id,
      approvalStatus: "approved",
      isActive: true,
    });

    if (!tuition) {
      throw new AppError(404, "Tuition not found", "TUITION_NOT_FOUND");
    }

    // Only retrieve reviews from accepted applications.
    const applications = await applicationsCollection()
      .find({
        tuitionId: id,
        status: "accepted",
        review: { $exists: true },
      })
      .sort({ "review.submittedAt": -1 })
      .toArray();

    // Return only public review information.
    const reviews = applications.map((application) => ({
      studentName: application.studentName,
      rating: application.review!.rating,
      feedback: application.review!.feedback,
      submittedAt: application.review!.submittedAt,
    }));

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : Math.round(
            (reviews.reduce(
              (total, review) => total + review.rating,
              0,
            ) /
              totalReviews) *
              10,
          ) / 10;

    return {
      averageRating,
      totalReviews,
      reviews,
    };
  },

  // Update a tutor's own tuition post.
  async update(
    id: string,
    input: Partial<CreateTuitionInput>,
    auth: { userId: string },
  ): Promise<TuitionDoc> {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(auth.userId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const updated = await tuitionsCollection().findOneAndUpdate(
      {
        _id: new ObjectId(id),
        tutorId: new ObjectId(auth.userId),
      },
      {
        $set: {
          ...input,
          approvalStatus: "pending" as TuitionApprovalStatus,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!updated) {
      throw new AppError(
        404,
        "Tuition not found or you are not the owner",
        "TUITION_NOT_FOUND",
      );
    }

    return updated;
  },

  // Activate or deactivate a tutor's own tuition post.
  async setActive(
    id: string,
    isActive: boolean,
    tutorId: string,
  ): Promise<TuitionDoc> {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(tutorId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const updated = await tuitionsCollection().findOneAndUpdate(
      {
        _id: new ObjectId(id),
        tutorId: new ObjectId(tutorId),
      },
      {
        $set: {
          isActive,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!updated) {
      throw new AppError(
        404,
        "Tuition not found or you are not the owner",
        "TUITION_NOT_FOUND",
      );
    }

    return updated;
  },

  // Approve or reject a tuition post by admin.
  async setApprovalStatus(
    id: string,
    status: "approved" | "rejected",
  ): Promise<TuitionDoc> {
    if (!ObjectId.isValid(id)) {
      throw new AppError(400, "Invalid tuition ID", "INVALID_TUITION_ID");
    }

    const updated = await tuitionsCollection().findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          approvalStatus: status,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!updated) {
      throw new AppError(404, "Tuition not found", "TUITION_NOT_FOUND");
    }

    return updated;
  },

  // Admin: Delete any tuition post.
  async deleteById(id: string): Promise<void> {
    if (!ObjectId.isValid(id)) {
      throw new AppError(400, "Invalid tuition ID", "INVALID_TUITION_ID");
    }

    const tuitionId = new ObjectId(id);

    const result = await tuitionsCollection().deleteOne({
      _id: tuitionId,
    });

    if (result.deletedCount === 0) {
      throw new AppError(404, "Tuition not found", "TUITION_NOT_FOUND");
    }

    // Delete applications related to this tuition.
    await applicationsCollection().deleteMany({ tuitionId });
  },

  // Tutor: Delete only their own tuition post.
  async deleteMine(id: string, tutorId: string): Promise<void> {
    if (!ObjectId.isValid(id) || !ObjectId.isValid(tutorId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const tuitionId = new ObjectId(id);

    const result = await tuitionsCollection().deleteOne({
      _id: tuitionId,
      tutorId: new ObjectId(tutorId),
    });

    if (result.deletedCount === 0) {
      throw new AppError(
        404,
        "Tuition not found or you are not the owner",
        "TUITION_NOT_FOUND",
      );
    }

    // Delete applications related to this tuition.
    await applicationsCollection().deleteMany({ tuitionId });
  },
};
