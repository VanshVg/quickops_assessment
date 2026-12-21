import { describe, expect, it } from "vitest";
import seed from "@/database/seed.json";
import { IAgent, IRequest, Skill, UnassignedReason } from "@/database/types";
import { assignRequests, sortRequests } from "@/modules/assignments/engine";

const agent = (
  id: string,
  skills: Skill[],
  remainingCapacity: number,
): IAgent => ({
  id,
  name: id,
  skills,
  capacityPoints: remainingCapacity,
  remainingCapacity,
});

const request = (
  id: string,
  skill: Skill,
  effortPoints: number,
  extra: Partial<IRequest> = {},
): IRequest => ({
  id,
  title: `Request ${id}`,
  priority: 2,
  skill,
  effortPoints,
  createdAt: "2026-11-10T09:00:00.000Z",
  assignedAgentId: null,
  assignedAgentName: null,
  unassignedReason: null,
  ...extra,
});

describe("sortRequests", () => {
  it("sorts by priority, then createdAt, then id", () => {
    const requests = [
      request("R100", Skill.Api, 1, { priority: 2 }),
      request("R5", Skill.Api, 1, {
        priority: 1,
        createdAt: "2026-11-10T10:00:00.000Z",
      }),
      request("R99", Skill.Api, 1, { priority: 2 }),
      request("R7", Skill.Api, 1, {
        priority: 1,
        createdAt: "2026-11-10T08:00:00.000Z",
      }),
    ];

    expect(sortRequests(requests).map((r) => r.id)).toEqual([
      "R7",
      "R5",
      "R99",
      "R100",
    ]);
  });
});

describe("assignRequests", () => {
  it("records no_matching_skill when no agent has the skill", () => {
    const decisions = assignRequests(
      [agent("A1", [Skill.Api], 5)],
      [request("R1", Skill.Security, 1)],
    );

    expect(decisions).toEqual([
      {
        requestId: "R1",
        agentId: null,
        reason: UnassignedReason.NoMatchingSkill,
      },
    ]);
  });

  it("records no_capacity when skilled agents are full", () => {
    const decisions = assignRequests(
      [agent("A1", [Skill.Api], 4), agent("A2", [Skill.Ui], 5)],
      [request("R1", Skill.Api, 5)],
    );

    expect(decisions[0]).toEqual({
      requestId: "R1",
      agentId: null,
      reason: UnassignedReason.NoCapacity,
    });
  });

  it("picks the agent with most capacity left after assignment", () => {
    const decisions = assignRequests(
      [agent("A1", [Skill.Api], 4), agent("A2", [Skill.Api], 5)],
      [request("R1", Skill.Api, 3)],
    );

    expect(decisions[0].agentId).toBe("A2");
  });

  it("breaks ties by the lowest agent id", () => {
    const decisions = assignRequests(
      [agent("A3", [Skill.Data], 1), agent("A2", [Skill.Data], 1)],
      [request("R1", Skill.Data, 1)],
    );

    expect(decisions[0].agentId).toBe("A2");
  });

  it("uses capacity already taken by existing assignments", () => {
    const decisions = assignRequests(
      [agent("A1", [Skill.Api], 1)],
      [request("R1", Skill.Api, 2)],
    );

    expect(decisions[0].reason).toBe(UnassignedReason.NoCapacity);
  });

  it("counts capacity used earlier in the same run", () => {
    const decisions = assignRequests(
      [agent("A1", [Skill.Api], 4)],
      [request("R1", Skill.Api, 3), request("R2", Skill.Api, 3)],
    );

    expect(decisions).toEqual([
      { requestId: "R1", agentId: "A1", reason: null },
      { requestId: "R2", agentId: null, reason: UnassignedReason.NoCapacity },
    ]);
  });

  it("skips requests that are already assigned", () => {
    const decisions = assignRequests(
      [agent("A1", [Skill.Api], 4)],
      [
        request("R1", Skill.Api, 1, { assignedAgentId: "A1" }),
        request("R2", Skill.Api, 1),
      ],
    );

    expect(decisions.map((d) => d.requestId)).toEqual(["R2"]);
  });

  it("does not change the agents passed in", () => {
    const agents = [agent("A1", [Skill.Api], 4)];
    assignRequests(agents, [request("R1", Skill.Api, 3)]);

    expect(agents[0].remainingCapacity).toBe(4);
  });

  it("assigns the seed data as expected", () => {
    const agents = seed.agents.map((a) => ({
      ...a,
      skills: a.skills as Skill[],
      remainingCapacity: a.capacityPoints,
    }));
    const requests = seed.requests.map((r) =>
      request(r.id, r.skill as Skill, r.effortPoints, {
        title: r.title,
        priority: r.priority,
        createdAt: new Date(r.createdAt).toISOString(),
      }),
    );

    expect(assignRequests(agents, requests)).toEqual([
      { requestId: "R101", agentId: "A2", reason: null },
      { requestId: "R103", agentId: "A3", reason: null },
      {
        requestId: "R105",
        agentId: null,
        reason: UnassignedReason.NoMatchingSkill,
      },
      { requestId: "R102", agentId: "A1", reason: null },
      { requestId: "R106", agentId: null, reason: UnassignedReason.NoCapacity },
      { requestId: "R107", agentId: "A1", reason: null },
      { requestId: "R108", agentId: null, reason: UnassignedReason.NoCapacity },
      { requestId: "R104", agentId: "A2", reason: null },
      { requestId: "R109", agentId: "A2", reason: null },
    ]);
  });
});
