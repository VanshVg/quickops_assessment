import Joi from "joi";
import { throwAppError } from "./error.helper";

export const parseBody = async (req: Request) => {
  try {
    return await req.json();
  } catch {
    return throwAppError({
      message: "Invalid JSON body",
      statusCode: 400,
      toast: true,
    });
  }
};

export const validateBody = <T>(schema: Joi.ObjectSchema<T>, body: unknown) => {
  const { error, value } = schema.validate(body, { abortEarly: false });

  if (error) {
    throwAppError({
      message: "Validation failed",
      statusCode: 422,
      toast: true,
      data: error.details.map((detail) => detail.message).join(", "),
    });
  }

  return value as T;
};
