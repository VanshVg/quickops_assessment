import { getDb } from "@/database/connection";
import { IAgent } from "@/database/types";

interface IAgentRow {
  id: string;
  name: string;
  skills: string;
  capacity_points: number;
  used_capacity: number;
}

export const fetchAllAgents = (): IAgent[] => {
  const rows = getDb()
    .prepare(
      `SELECT a.id, a.name, a.skills, a.capacity_points,
              COALESCE(SUM(r.effort_points), 0) AS used_capacity
       FROM agents a
       LEFT JOIN requests r ON r.assigned_agent_id = a.id
       GROUP BY a.id
       ORDER BY a.id`,
    )
    .all() as IAgentRow[];

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    skills: JSON.parse(row.skills),
    capacityPoints: row.capacity_points,
    remainingCapacity: row.capacity_points - row.used_capacity,
  }));
};
