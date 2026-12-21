export enum ResponseType {
  Success = "success",
  Error = "error",
}

export interface IGeneralResponse {
  data?: unknown;
  message: string;
  statusCode: number;
  toast: boolean;
  responseType?: ResponseType;
}

export interface IAppError {
  message: string;
  statusCode: number;
  toast?: boolean;
  data?: unknown;
}
