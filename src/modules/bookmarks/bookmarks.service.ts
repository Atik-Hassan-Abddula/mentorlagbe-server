
import { ObjectId } from "mongodb";
import { AppError } from "../../utils/AppError.js";
import { usersCollection } from "../users/users.model.js";
import { tuitionsCollection } from "../tuitions/tuitions.model.js";

export const bookmarksService = {
  // Save a tuition for a student.
  async add(userId: string, tuitionId: string) {
    if (!ObjectId.isValid(userId) || !ObjectId.isValid(tuitionId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const userObjectId = new ObjectId(userId);
    const tuitionObjectId = new ObjectId(tuitionId);

    const tuition = await tuitionsCollection().findOne({
      _id: tuitionObjectId,
      approvalStatus: "approved",
      isActive: true,
    });

    if (!tuition) {
      throw new AppError(404, "Tuition not found", "TUITION_NOT_FOUND");
    }

    const user = await usersCollection().findOneAndUpdate(
      { _id: userObjectId },
      {
        $addToSet: {
          savedTuitionIds: tuitionObjectId,
        },
        $set: {
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!user) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }

    return {
      tuitionId: tuitionObjectId.toString(),
      saved: true,
    };
  },

  // Remove a saved tuition.
  async remove(userId: string, tuitionId: string) {
    if (!ObjectId.isValid(userId) || !ObjectId.isValid(tuitionId)) {
      throw new AppError(400, "Invalid ID", "INVALID_ID");
    }

    const user = await usersCollection().findOneAndUpdate(
      { _id: new ObjectId(userId) },
      {
        $pull: {
          savedTuitionIds: new ObjectId(tuitionId),
        },
        $set: {
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!user) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }

    return {
      tuitionId,
      saved: false,
    };
  },

  // Get all saved and currently available tuition posts.
  async list(userId: string) {
    if (!ObjectId.isValid(userId)) {
      throw new AppError(400, "Invalid user ID", "INVALID_USER_ID");
    }

    const user = await usersCollection().findOne(
      { _id: new ObjectId(userId) },
      { projection: { savedTuitionIds: 1 } },
    );

    if (!user) {
      throw new AppError(404, "User not found", "USER_NOT_FOUND");
    }

    const savedIds = user.savedTuitionIds ?? [];

    if (savedIds.length === 0) {
      return [];
    }

    const tuitions = await tuitionsCollection()
      .find({
        _id: { $in: savedIds },
        approvalStatus: "approved",
        isActive: true,
      })
      .toArray();

    // Preserve the original bookmark order.
    const tuitionMap = new Map(
      tuitions.map((tuition) => [tuition._id.toString(), tuition]),
    );

    return savedIds
      .map((id) => tuitionMap.get(id.toString()))
      .filter((tuition) => tuition !== undefined);
  },
};
