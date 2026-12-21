import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "@/database/connection";
import { Skill } from "@/database/types";
import { fetchAllAgents } from "@/repositories/agents.repository";
import {
  createRequest,
  fetchAllRequests,
} from "@/repositories/requests.repository";

describe("database", () => {
  beforeEach(() => {
    closeDb();
  });

  it("seeds agents and requests on first open", () => {
    const agents = fetchAllAgents();
    expect(agents).toHaveLength(3);
    expect(agents[0]).toMatchObject({
      id: "A1",
      name: "Anika",
      skills: ["api", "ui"],
      capacityPoints: 4,
      remainingCapacity: 4,
    });

    const requests = fetchAllRequests();
    expect(requests).toHaveLength(9);
    expect(requests[0].id).toBe("R101");
    expect(requests[0].createdAt).toBe("2026-11-10T09:00:00.000Z");
    requests.forEach((request) => {
      expect(request.assignedAgentId).toBeNull();
      expect(request.unassignedReason).toBeNull();
    });
  });

  describe("with a database file", () => {
    const originalPath = process.env.DB_PATH;
    const filePath = path.join(os.tmpdir(), `quickops-test-${Date.now()}.db`);

    beforeEach(() => {
      process.env.DB_PATH = filePath;
    });

    afterEach(() => {
      closeDb();
      process.env.DB_PATH = originalPath;
      fs.rmSync(filePath, { force: true });
    });

    it("keeps data after reopening the same file", () => {
      createRequest({
        title: "Persist me",
        priority: 2,
        skill: Skill.Api,
        effortPoints: 1,
      });
      closeDb();

      expect(fetchAllRequests()).toHaveLength(10);
      expect(fetchAllAgents()).toHaveLength(3);
    });
  });
});
