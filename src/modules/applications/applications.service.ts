import { NotImplementedError } from "../../utils/AppError.js";
import { applicationsCollection } from "./applications.model.js";

export const applicationsService = {
  async create(_input: unknown): Promise<never> {
    void applicationsCollection;
    throw new NotImplementedError("Application creation");
  },

  async list(_input: unknown): Promise<never> {
    throw new NotImplementedError("Application listing");
  },

  async setStatus(_id: string, _status: string): Promise<never> {
    throw new NotImplementedError("Application status update");
  },
};
