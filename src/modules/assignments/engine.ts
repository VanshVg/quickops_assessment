import { IAgent, IRequest, UnassignedReason } from "@/database/types";
import { IAssignmentDecision } from "./types";

const compareIds = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true });

export const sortRequests = (requests: IRequest[]) =>
  [...requests].sort(
    (a, b) =>
      a.priority - b.priority ||
      Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
      compareIds(a.id, b.id),
  );

export const assignRequests = (agents: IAgent[], requests: IRequest[]) => {
  const remaining: Record<string, number> = {};
  agents.forEach((agent) => {
    remaining[agent.id] = agent.remainingCapacity;
  });

  const pending = sortRequests(
    requests.filter((request) => request.assignedAgentId === null),
  );

  return pending.map((request): IAssignmentDecision => {
    const skilledAgents = agents.filter((agent) =>
      agent.skills.includes(request.skill),
    );
    if (skilledAgents.length === 0) {
      return {
        requestId: request.id,
        agentId: null,
        reason: UnassignedReason.NoMatchingSkill,
      };
    }

    const eligibleAgents = skilledAgents.filter(
      (agent) => remaining[agent.id] >= request.effortPoints,
    );
    if (eligibleAgents.length === 0) {
      return {
        requestId: request.id,
        agentId: null,
        reason: UnassignedReason.NoCapacity,
      };
    }

    // Most capacity left after taking this request, then lowest id
    const [chosen] = eligibleAgents.sort(
      (a, b) => remaining[b.id] - remaining[a.id] || compareIds(a.id, b.id),
    );
    remaining[chosen.id] -= request.effortPoints;

    return { requestId: request.id, agentId: chosen.id, reason: null };
  });
};
