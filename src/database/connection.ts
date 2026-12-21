import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import seed from "./seed.json";

const DEFAULT_DB_PATH = "data/quickops.db";

let db: Database.Database | null = null;

const createTables = (database: Database.Database) => {
  database.exec(`
    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      skills TEXT NOT NULL,
      capacity_points INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      priority INTEGER NOT NULL,
      skill TEXT NOT NULL,
      effort_points INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      assigned_agent_id TEXT REFERENCES agents(id),
      unassigned_reason TEXT,
      assigned_at TEXT
    );
  `);
};

const seedData = (database: Database.Database) => {
  const { count } = database
    .prepare("SELECT COUNT(*) AS count FROM agents")
    .get() as { count: number };
  if (count > 0) return;

  const insertAgent = database.prepare(
    "INSERT INTO agents (id, name, skills, capacity_points) VALUES (?, ?, ?, ?)",
  );
  const insertRequest = database.prepare(
    `INSERT INTO requests (id, title, priority, skill, effort_points, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );

  database.transaction(() => {
    for (const agent of seed.agents) {
      insertAgent.run(
        agent.id,
        agent.name,
        JSON.stringify(agent.skills),
        agent.capacityPoints,
      );
    }
    for (const request of seed.requests) {
      insertRequest.run(
        request.id,
        request.title,
        request.priority,
        request.skill,
        request.effortPoints,
        new Date(request.createdAt).toISOString(),
      );
    }
  })();
};

export const getDb = () => {
  if (db) return db;

  const dbPath = process.env.DB_PATH || DEFAULT_DB_PATH;
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma("foreign_keys = ON");

  createTables(db);
  seedData(db);

  return db;
};

export const closeDb = () => {
  if (db) {
    db.close();
    db = null;
  }
};
