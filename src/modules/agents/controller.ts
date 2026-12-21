import { handleError } from "@/lib/helpers/error.helper";
import { generalResponse } from "@/lib/helpers/response.helper";
import { AGENT_MESSAGES } from "./messages";
import * as agentServices from "./services";

export const getAgents = async () => {
  try {
    const data = agentServices.getAgents();
    return generalResponse({
      data,
      message: AGENT_MESSAGES.AGENTS_FETCHED,
      statusCode: 200,
      toast: false,
    });
  } catch (error) {
    return handleError(error);
  }
};
