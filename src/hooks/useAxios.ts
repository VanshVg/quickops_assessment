import { AxiosError } from "axios";
import { useState } from "react";
import { Axios } from "@/config/axios.config";

const getErrorResult = (error: unknown) => {
  const axiosError = error as AxiosError;
  return {
    error: axiosError?.message || error,
    data: axiosError?.response?.data,
  };
};

export const useAxiosGet = () => {
  const [isLoading, setIsLoading] = useState(false);

  const getRequest = async (url: string) => {
    try {
      setIsLoading(true);
      const response = await Axios.get(url);
      return { data: response.data };
    } catch (error) {
      return getErrorResult(error);
    } finally {
      setIsLoading(false);
    }
  };

  return [getRequest, { isLoading }] as const;
};

export const useAxiosPost = () => {
  const [isLoading, setIsLoading] = useState(false);

  const postRequest = async (url: string, data?: object) => {
    try {
      setIsLoading(true);
      const response = await Axios.post(url, data);
      return { data: response.data };
    } catch (error) {
      return getErrorResult(error);
    } finally {
      setIsLoading(false);
    }
  };

  return [postRequest, { isLoading }] as const;
};
