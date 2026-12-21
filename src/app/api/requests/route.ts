import { createRequest, getRequests } from "@/modules/requests/controller";

export const GET = () => getRequests();

export const POST = (req: Request) => createRequest(req);
