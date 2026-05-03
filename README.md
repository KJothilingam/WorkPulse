# Personal Work Tracker

Full-stack personal work tracking app: **Spring Boot 3 (Java 21) + MySQL** API and **Angular 19** (standalone) UI with **TailwindCSS**, **Angular Material**, **FullCalendar**, and **Chart.js**.

## Prerequisites

- **JDK 21**
- **Maven 3.9+**
- **Node.js 20+** and npm
- **MySQL 8** (server running locally or reachable from your machine)

## 1. Database setup

Create the schema (optional if you rely on JPA `ddl-auto: update`):

```bash
mysql -u root -p < mysql/schema.sql
```

Load sample data (optional; uses year **2026** in `sample-data.sql`—edit dates if your dashboard year differs):

```bash
mysql -u root -p < mysql/sample-data.sql
```

## 2. Backend (Spring Boot)

Edit credentials in `work-tracker-backend/src/main/resources/application.yml` if needed:

- `spring.datasource.username` / `password`
- `app.leave.annual-total` — paid leave days per calendar year (default **20**)

Run:

```bash
cd work-tracker-backend
mvn spring-boot:run
```

API base: `http://localhost:8080`

Dashboard metrics use the **current calendar year** for counts and leave balance (`remainingLeaves = annualTotal - leaveDaysRecordedThisYear`).

## 3. Frontend (Angular)

From another terminal:

```bash
cd work-tracker-frontend
npm install
npm start
```

The dev server uses `proxy.conf.json` to forward `/api` to `http://localhost:8080`. Open **http://localhost:4200**.

Routes:

- `/dashboard` — summary cards + pie + bar charts  
- `/calendar` — FullCalendar month view; click a day or event to add/edit/delete  
- `/tasks` — Kanban (drag/drop) + new task form  

Use the toolbar icon to toggle **dark / light** mode (persisted in `localStorage`).

Production build:

```bash
cd work-tracker-frontend
npx ng build
```

Serve the API and host `dist/work-tracker-frontend/browser` behind a reverse proxy that maps `/api` to the Spring Boot service.

---

## API reference

### Work entries

| Method | Path | Description |
|--------|------|---------------|
| GET | `/api/entries` | List all entries |
| POST | `/api/entries` | Create (one entry per **date**; `409` if date exists) |
| PUT | `/api/entries/{id}` | Update |
| DELETE | `/api/entries/{id}` | Delete |

**Body (JSON)** — `type`: `OFFICE` | `WFH` | `LEAVE` | `HOLIDAY`

```json
{
  "date": "2026-05-15",
  "type": "LEAVE",
  "leaveType": "Annual",
  "notes": "Long weekend"
}
```

### Dashboard

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/summary` | Aggregated stats for the current year |

**Response shape:**

```json
{
  "totalLeaves": 3,
  "remainingLeaves": 17,
  "wfhDays": 5,
  "officeDays": 12,
  "monthlyBreakdown": [
    { "month": 1, "leaveCount": 2 },
    { "month": 2, "leaveCount": 0 }
  ],
  "distribution": {
    "office": 12,
    "wfh": 5,
    "leave": 3
  }
}
```

### Tasks

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create |
| PUT | `/api/tasks/{id}` | Update |
| DELETE | `/api/tasks/{id}` | Delete |

**Body (JSON)** — `status`: `TODO` | `IN_PROGRESS` | `DONE`

```json
{
  "title": "Review dashboard",
  "description": "Charts + cards",
  "status": "IN_PROGRESS"
}
```

---

## API testing examples (curl)

Replace credentials/host as needed.

```bash
# Summary
curl -s http://localhost:8080/api/dashboard/summary | jq .

# List entries
curl -s http://localhost:8080/api/entries | jq .

# Create entry
curl -s -X POST http://localhost:8080/api/entries \
  -H "Content-Type: application/json" \
  -d "{\"date\":\"2026-05-20\",\"type\":\"WFH\",\"leaveType\":null,\"notes\":\"Deep work\"}" | jq .

# Update entry (id 1)
curl -s -X PUT http://localhost:8080/api/entries/1 \
  -H "Content-Type: application/json" \
  -d "{\"date\":\"2026-05-20\",\"type\":\"OFFICE\",\"leaveType\":null,\"notes\":\"Team day\"}" | jq .

# Delete entry
curl -s -o /dev/null -w "%{http_code}" -X DELETE http://localhost:8080/api/entries/1

# Tasks
curl -s http://localhost:8080/api/tasks | jq .

curl -s -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Ship v1\",\"description\":null,\"status\":\"TODO\"}" | jq .
```

On Windows PowerShell, use `Invoke-RestMethod` instead of `curl` if you prefer native cmdlets.

---

## Project layout

| Path | Role |
|------|------|
| `work-tracker-backend/` | Spring Boot: controllers, services, JPA entities, DTOs |
| `work-tracker-frontend/` | Angular app: pages, shared components, API services |
| `mysql/schema.sql` | Reference DDL |
| `mysql/sample-data.sql` | Optional seed data |

---

## Troubleshooting

- **CORS**: Backend allows `http://localhost:*` for dev. Use the Angular proxy for `/api` during `ng serve`.
- **409 on POST entry**: Another row already exists for that `date` (unique constraint).
- **Empty dashboard**: No `work_entry` rows for the **current calendar year**, or DB not connected—check logs and `application.yml`.
