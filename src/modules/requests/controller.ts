import { handleError } from "@/lib/helpers/error.helper";
import { generalResponse } from "@/lib/helpers/response.helper";
import { parseBody, validateBody } from "@/lib/helpers/validation.helper";
import { REQUEST_MESSAGES } from "./messages";
import { createRequestSchema } from "./schema";
import * as requestServices from "./services";

export const getRequests = async () => {
  try {
    const data = requestServices.getRequests();
    return generalResponse({
      data,
      message: REQUEST_MESSAGES.REQUESTS_FETCHED,
      statusCode: 200,
      toast: false,
    });
  } catch (error) {
    return handleError(error);
  }
};

export const createRequest = async (req: Request) => {
  try {
    const body = await parseBody(req);
    const payload = validateBody(createRequestSchema, body);
    const data = requestServices.addRequest(payload);
    return generalResponse({
      data,
      message: REQUEST_MESSAGES.REQUEST_CREATED,
      statusCode: 201,
      toast: true,
    });
  } catch (error) {
    return handleError(error);
  }
};
