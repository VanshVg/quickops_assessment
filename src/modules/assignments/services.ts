import { getDb } from "@/database/connection";
import { UnassignedReason } from "@/database/types";
import { fetchAllAgents } from "@/repositories/agents.repository";
import {
  assignRequest,
  fetchUnassignedRequests,
  setUnassignedReason,
} from "@/repositories/requests.repository";
import { assignRequests } from "./engine";
import { IAssignmentSummary } from "./types";

export const runAssignment = () => {
  const db = getDb();

  return db.transaction((): IAssignmentSummary => {
    const decisions = assignRequests(
      fetchAllAgents(),
      fetchUnassignedRequests(),
    );

    const summary: IAssignmentSummary = {
      assignedCount: 0,
      unassignedIds: [],
      unassigned: [],
    };

    for (const decision of decisions) {
      if (decision.agentId) {
        assignRequest(decision.requestId, decision.agentId);
        summary.assignedCount++;
      } else {
        const reason = decision.reason as UnassignedReason;
        setUnassignedReason(decision.requestId, reason);
        summary.unassignedIds.push(decision.requestId);
        summary.unassigned.push({ id: decision.requestId, reason });
      }
    }

    return summary;
  })();
};
