# Ops Queue - QuickOps Full Stack Assessment

![Ops Queue](docs/screenshot.png)

## Tech Stack

- **Next.js + TypeScript**
- **SQLite** using **better-sqlite3**
- **Joi** for validation
- **Tailwind CSS**

---

## Installation & Setup

### Install dependencies

```
npm install
```

### Run in development

```
npm run dev
```

Open http://localhost:3000

### Production build

```
npm run build && npm start
```

On first start the app creates `data/quickops.db` and loads the agents and requests from `src/database/seed.json`. After that the data stays in the file, so new requests and assignments survive a restart. Delete the `data/` folder to start again from the seed. The database path can be changed with the `DB_PATH` environment variable.

---

## API

Every response has the same shape:

```json
{ "data": ..., "message": "...", "toast": true, "responseType": "success" | "error" }
```

| Method | Route                  | Description                                                                                               |
| ------ | ---------------------- | --------------------------------------------------------------------------------------------------------- |
| GET    | `/api/agents`          | List agents with their skills, `capacityPoints` and `remainingCapacity`                                   |
| GET    | `/api/requests`        | List all requests with `assignedAgentId`, `assignedAgentName` and `unassignedReason`, in assignment order |
| POST   | `/api/requests`        | Create a request                                                                                          |
| POST   | `/api/assignments/run` | Run the assignment and return a summary                                                                   |

### POST `/api/requests`

```json
{
  "title": "Checkout button misaligned",
  "priority": 1,
  "skill": "ui",
  "effortPoints": 2
}
```

- `title` - 3 to 120 characters (trimmed)
- `priority` - 1, 2 or 3 (1 is highest)
- `skill` - `api`, `ui`, `data` or `security`
- `effortPoints` - integer from 1 to 5

The server generates the `id` (`R110`, `R111`, ...) and `createdAt`.

| Status | When                                           |
| ------ | ---------------------------------------------- |
| 201    | Request created, created request in `data`     |
| 400    | Body is not valid JSON                         |
| 422    | Validation failed, all errors listed in `data` |

Numbers must be sent as numbers (`"1"` is rejected) and unknown fields are rejected.

### POST `/api/assignments/run`

No body. Returns a summary of this run:

```json
{
  "assignedCount": 6,
  "unassignedIds": ["R105", "R106", "R108"],
  "unassigned": [
    { "id": "R105", "reason": "no_matching_skill" },
    { "id": "R106", "reason": "no_capacity" },
    { "id": "R108", "reason": "no_capacity" }
  ]
}
```

Unsupported methods on these routes return 405 and unexpected errors return 500.

---

## Design Notes

### Data model

Two SQLite tables:

- `agents` - `id`, `name`, `skills` (JSON array), `capacity_points`
- `requests` - `id`, `title`, `priority`, `skill`, `effort_points`, `created_at`, `assigned_agent_id`, `unassigned_reason`, `assigned_at`

An agent's remaining capacity is not stored. It is calculated as `capacity_points` minus the effort of all requests assigned to that agent, so it can never get out of sync with the assignments. The database uses snake_case columns and the API returns camelCase to match the brief.

### Algorithm

1. Load agents with their remaining capacity and all requests that have no agent yet.
2. Sort them by priority and then `createdAt`, then request id.
3. For each request:
   - no agent has the skill -> `no_matching_skill`
   - agents have the skill but none has enough remaining capacity -> `no_capacity`
   - otherwise pick the agent with the most capacity left after taking the request, ties go to the lowest agent id, and reduce that agent's capacity for the rest of the run
4. Save the assignments and reasons and return the summary.

Requests that already have an agent are never read for re-assignment and the update query only touches rows where `assigned_agent_id IS NULL`, so an existing assignment cannot change. Capacity only goes down, so running again without new requests assigns nothing and writes the same reasons back, which leaves the state the same.

With the supplied seed the first run assigns 6 requests: R101 -> Dev, R103 -> Mira, R102 -> Anika, R107 -> Anika, R104 -> Dev and R109 -> Dev. R105 has no matching skill and R106 / R108 have no capacity.

### Assumptions

- Capacity is used up by every assigned request and not just the ones assigned in the current run. Nothing in the brief frees capacity so there is no "done" status.
- Request ids are compared by their number so R110 comes after R109.
- Unassigned requests are tried again on every run and their reason is updated.

### Improvement

Add a way to mark a request as done so its effort is given back to the agent. Right now capacity only goes down so the agents eventually fill up for good.

---

## Tests

`npm test` runs 41 tests:

- `tests/engine.test.ts` - ordering, skill mismatch, insufficient capacity, most remaining capacity, tie-breaking, capacity used by earlier assignments and the full seed scenario
- `tests/assignments.service.test.ts` - first run on the seed, a second run with no changes, existing assignments kept when new requests are added
- `tests/requests.schema.test.ts` - validation rules for every field
- `tests/requests.route.test.ts` - malformed JSON, invalid input, create and list responses
- `tests/database.test.ts` - seeding on first run and data kept after reopening the database file
- `tests/date.util.test.ts` - date format shown in the queue

---

## Incomplete Items

N/A

---

## Time Spent

Around 4.5 hours
