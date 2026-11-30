import { NotImplementedError } from "../../utils/AppError.js";
import { tuitionsCollection } from "./tuitions.model.js";

export const tuitionsService = {
  async create(_input: unknown): Promise<never> {
    void tuitionsCollection;
    throw new NotImplementedError("Tuition creation");
  },

  async list(_input: unknown): Promise<never> {
    throw new NotImplementedError("Tuition listing");
  },

  async findById(_id: string): Promise<never> {
    throw new NotImplementedError("Tuition lookup");
  },

  async update(_id: string, _input: unknown): Promise<never> {
    throw new NotImplementedError("Tuition update");
  },
};
