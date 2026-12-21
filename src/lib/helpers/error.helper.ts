import { IAppError, ResponseType } from "../types";
import { AppError } from "../utils/error.util";
import { generalResponse } from "./response.helper";

export const throwAppError = ({
  message,
  statusCode,
  toast,
  data = null,
}: IAppError): never => {
  throw new AppError(statusCode, message, data, toast);
};

export const handleError = (error: unknown) => {
  if (error instanceof AppError) {
    return generalResponse({
      data: error.data,
      message: error.message,
      responseType: ResponseType.Error,
      toast: error.toast,
      statusCode: error.status,
    });
  }

  console.error(error);
  return generalResponse({
    data: null,
    message: "Something went wrong!",
    responseType: ResponseType.Error,
    toast: true,
    statusCode: 500,
  });
};
