import { UnassignedReason } from "@/database/types";

export interface IAssignmentDecision {
  requestId: string;
  agentId: string | null;
  reason: UnassignedReason | null;
}

export interface IAssignmentSummary {
  assignedCount: number;
  unassignedIds: string[];
  unassigned: { id: string; reason: UnassignedReason }[];
}
