import { ICreateRequest } from "@/database/types";
import {
  createRequest,
  fetchAllRequests,
} from "@/repositories/requests.repository";

export const getRequests = () => {
  return fetchAllRequests();
};

export const addRequest = (data: ICreateRequest) => {
  return createRequest(data);
};
