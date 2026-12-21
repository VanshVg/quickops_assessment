import { getDb } from "@/database/connection";
import {
  ICreateRequest,
  IRequest,
  Skill,
  UnassignedReason,
} from "@/database/types";

interface IRequestRow {
  id: string;
  title: string;
  priority: number;
  skill: Skill;
  effort_points: number;
  created_at: string;
  assigned_agent_id: string | null;
  assigned_agent_name: string | null;
  unassigned_reason: UnassignedReason | null;
}

const SELECT_REQUESTS = `
  SELECT r.*, a.name AS assigned_agent_name
  FROM requests r
  LEFT JOIN agents a ON a.id = r.assigned_agent_id
`;

const ORDER_BY =
  "ORDER BY r.priority, r.created_at, CAST(SUBSTR(r.id, 2) AS INTEGER)";

const toRequest = (row: IRequestRow): IRequest => ({
  id: row.id,
  title: row.title,
  priority: row.priority,
  skill: row.skill,
  effortPoints: row.effort_points,
  createdAt: row.created_at,
  assignedAgentId: row.assigned_agent_id,
  assignedAgentName: row.assigned_agent_name,
  unassignedReason: row.unassigned_reason,
});

export const fetchAllRequests = (): IRequest[] => {
  const rows = getDb()
    .prepare(`${SELECT_REQUESTS} ${ORDER_BY}`)
    .all() as IRequestRow[];
  return rows.map(toRequest);
};

export const fetchUnassignedRequests = (): IRequest[] => {
  const rows = getDb()
    .prepare(`${SELECT_REQUESTS} WHERE r.assigned_agent_id IS NULL ${ORDER_BY}`)
    .all() as IRequestRow[];
  return rows.map(toRequest);
};

export const fetchRequestById = (id: string): IRequest | null => {
  const row = getDb().prepare(`${SELECT_REQUESTS} WHERE r.id = ?`).get(id) as
    | IRequestRow
    | undefined;
  return row ? toRequest(row) : null;
};

export const createRequest = (data: ICreateRequest): IRequest => {
  const db = getDb();

  const id = db.transaction(() => {
    const { lastNumber } = db
      .prepare(
        "SELECT MAX(CAST(SUBSTR(id, 2) AS INTEGER)) AS lastNumber FROM requests",
      )
      .get() as { lastNumber: number | null };
    const newId = `R${(lastNumber ?? 100) + 1}`;

    db.prepare(
      `INSERT INTO requests (id, title, priority, skill, effort_points, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      newId,
      data.title,
      data.priority,
      data.skill,
      data.effortPoints,
      new Date().toISOString(),
    );

    return newId;
  })();

  return fetchRequestById(id) as IRequest;
};

export const assignRequest = (id: string, agentId: string) => {
  getDb()
    .prepare(
      `UPDATE requests
       SET assigned_agent_id = ?, unassigned_reason = NULL, assigned_at = ?
       WHERE id = ? AND assigned_agent_id IS NULL`,
    )
    .run(agentId, new Date().toISOString(), id);
};

export const setUnassignedReason = (id: string, reason: UnassignedReason) => {
  getDb()
    .prepare(
      "UPDATE requests SET unassigned_reason = ? WHERE id = ? AND assigned_agent_id IS NULL",
    )
    .run(reason, id);
};
