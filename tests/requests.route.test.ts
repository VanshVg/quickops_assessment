import { beforeEach, describe, expect, it } from "vitest";
import { GET as getAgents } from "@/app/api/agents/route";
import { GET, POST } from "@/app/api/requests/route";
import { closeDb } from "@/database/connection";

const URL = "http://localhost/api/requests";

const postRequest = (body: string) =>
  POST(
    new Request(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    }),
  );

describe("/api/requests", () => {
  beforeEach(() => {
    closeDb();
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await postRequest("{bad");
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.responseType).toBe("error");
  });

  it("returns 422 for an invalid request", async () => {
    const response = await postRequest(
      JSON.stringify({ title: "ab", priority: 9, skill: "api" }),
    );
    const body = await response.json();

    expect(response.status).toBe(422);
    expect(body.responseType).toBe("error");
    expect(body.data).toContain("title");
  });

  it("creates a request with a generated id and createdAt", async () => {
    const response = await postRequest(
      JSON.stringify({
        title: "  Fix login page  ",
        priority: 2,
        skill: "ui",
        effortPoints: 1,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({
      id: "R110",
      title: "Fix login page",
      priority: 2,
      skill: "ui",
      effortPoints: 1,
      assignedAgentId: null,
      unassignedReason: null,
    });
    expect(new Date(body.data.createdAt).toISOString()).toBe(
      body.data.createdAt,
    );
  });

  it("lists all requests with their assignment fields", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(9);
    expect(body.data[0]).toHaveProperty("assignedAgentName");
    expect(body.data[0]).toHaveProperty("unassignedReason");
  });
});

describe("/api/agents", () => {
  beforeEach(() => {
    closeDb();
  });

  it("lists agents with remaining capacity", async () => {
    const response = await getAgents();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(3);
    expect(body.data[1]).toMatchObject({
      id: "A2",
      capacityPoints: 5,
      remainingCapacity: 5,
    });
  });
});
