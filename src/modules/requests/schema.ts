import Joi from "joi";
import { ICreateRequest, Skill } from "@/database/types";

export const createRequestSchema = Joi.object<ICreateRequest>({
  title: Joi.string().trim().min(3).max(120).required(),
  priority: Joi.number().strict().integer().valid(1, 2, 3).required(),
  skill: Joi.string()
    .valid(...Object.values(Skill))
    .required(),
  effortPoints: Joi.number().strict().integer().min(1).max(5).required(),
});
