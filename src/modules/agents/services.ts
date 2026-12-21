import { fetchAllAgents } from "@/repositories/agents.repository";

export const getAgents = () => {
  return fetchAllAgents();
};
