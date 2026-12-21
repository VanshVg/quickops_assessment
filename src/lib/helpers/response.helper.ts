import { NextResponse } from "next/server";
import { IGeneralResponse, ResponseType } from "../types";

export const generalResponse = ({
  data = null,
  message,
  responseType = ResponseType.Success,
  toast,
  statusCode,
}: IGeneralResponse) => {
  return NextResponse.json(
    { data, message, toast, responseType },
    { status: statusCode },
  );
};
