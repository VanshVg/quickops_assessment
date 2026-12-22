import { useAxiosGet, useAxiosPost } from "@/hooks/useAxios";
import { ICreateRequest } from "@/database/types";

export const useFetchRequestsApi = () => {
  const [callApi, { isLoading }] = useAxiosGet();

  const fetchRequestsApi = () => callApi("/requests");

  return { fetchRequestsApi, isLoading };
};

export const useCreateRequestApi = () => {
  const [callApi, { isLoading }] = useAxiosPost();

  const createRequestApi = (data: ICreateRequest) => callApi("/requests", data);

  return { createRequestApi, isLoading };
};

export const useRunAssignmentApi = () => {
  const [callApi, { isLoading }] = useAxiosPost();

  const runAssignmentApi = () => callApi("/assignments/run");

  return { runAssignmentApi, isLoading };
};
