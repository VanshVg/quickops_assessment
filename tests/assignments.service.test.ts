import { beforeEach, describe, expect, it } from "vitest";
import { POST } from "@/app/api/assignments/run/route";
import { closeDb } from "@/database/connection";
import { Skill, UnassignedReason } from "@/database/types";
import { runAssignment } from "@/modules/assignments/services";
import { fetchAllAgents } from "@/repositories/agents.repository";
import {
  createRequest,
  fetchAllRequests,
} from "@/repositories/requests.repository";

describe("runAssignment", () => {
  beforeEach(() => {
    closeDb();
  });

  it("assigns the seed requests on the first run", () => {
    const summary = runAssignment();

    expect(summary).toEqual({
      assignedCount: 6,
      unassignedIds: ["R105", "R106", "R108"],
      unassigned: [
        { id: "R105", reason: UnassignedReason.NoMatchingSkill },
        { id: "R106", reason: UnassignedReason.NoCapacity },
        { id: "R108", reason: UnassignedReason.NoCapacity },
      ],
    });

    const remaining = fetchAllAgents().map((agent) => agent.remainingCapacity);
    expect(remaining).toEqual([0, 0, 1]);

    const r109 = fetchAllRequests().find((request) => request.id === "R109");
    expect(r109).toMatchObject({
      assignedAgentId: "A2",
      assignedAgentName: "Dev",
      unassignedReason: null,
    });
  });

  it("changes nothing when run a second time", () => {
    const firstSummary = runAssignment();
    const afterFirstRun = fetchAllRequests();

    const secondSummary = runAssignment();

    expect(secondSummary.assignedCount).toBe(0);
    expect(secondSummary.unassignedIds).toEqual(firstSummary.unassignedIds);
    expect(fetchAllRequests()).toEqual(afterFirstRun);
  });

  it("keeps existing assignments when new requests arrive", () => {
    runAssignment();
    const assignedBefore = fetchAllRequests().filter(
      (request) => request.assignedAgentId,
    );

    createRequest({
      title: "UI polish",
      priority: 1,
      skill: Skill.Ui,
      effortPoints: 1,
    });
    const summary = runAssignment();

    expect(summary.assignedCount).toBe(1);
    const requests = fetchAllRequests();
    assignedBefore.forEach((before) => {
      expect(requests.find((request) => request.id === before.id)).toEqual(
        before,
      );
    });
    expect(requests.find((request) => request.id === "R110")).toMatchObject({
      assignedAgentId: "A3",
    });
  });
});

describe("POST /api/assignments/run", () => {
  beforeEach(() => {
    closeDb();
  });

  it("returns the run summary", async () => {
    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.responseType).toBe("success");
    expect(body.data.assignedCount).toBe(6);
    expect(body.data.unassignedIds).toEqual(["R105", "R106", "R108"]);
  });
});
