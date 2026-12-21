import { handleError } from "@/lib/helpers/error.helper";
import { generalResponse } from "@/lib/helpers/response.helper";
import { ASSIGNMENT_MESSAGES } from "./messages";
import * as assignmentServices from "./services";

export const runAssignment = async () => {
  try {
    const data = assignmentServices.runAssignment();
    return generalResponse({
      data,
      message: ASSIGNMENT_MESSAGES.ASSIGNMENT_COMPLETED,
      statusCode: 200,
      toast: true,
    });
  } catch (error) {
    return handleError(error);
  }
};
