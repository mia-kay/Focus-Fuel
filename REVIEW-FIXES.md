# Peer Review Fixes

This document summarizes two findings from the Milestone 1 peer code review of **FocusFuel** and the corresponding fixes implemented in the codebase.

---

## 1. Only One Distinct Data Model

### Finding
The backend initially contained only a single Mongoose data model, `StudyLog` (`backend/models/StudyLog.js`), which meant the project did not meet the two-distinct-models requirement.

### Fix Implemented
Added a second distinct Mongoose schema and model, `StudyGoal` (`backend/models/StudyGoal.js`), to store and manage daily study and recovery targets independently of `StudyLog`:

- **Fields & Validation:**
  - `title` (`String`, required, trimmed, 2–100 characters)
  - `targetStudyHours` (`Number`, required, `0.5`–`24`)
  - `targetSleepHours` (`Number`, required, `1`–`24`)
  - `maxStressLevel` (`Number`, required, `0`–`10`)
  - `notes` (`String`, optional, trimmed, max 300 characters)
  - `isActive` (`Boolean`, default `true`)
- **Timestamps:** Enabled Mongoose `timestamps: true` (`createdAt`, `updatedAt`).
- **Frontend Integration:** Added a **Study Goals** view (`frontend/src/components/StudyGoals.jsx`) and an **Active Goal** comparison summary on the Dashboard (`frontend/src/components/Dashboard.jsx`).

---

## 2. Incomplete REST API

### Finding
The API originally exposed only `GET /api/health`, `GET /api/logs`, and `POST /api/logs`, leaving out resource-specific endpoints (`/:id`), update/delete operations, and explicit invalid-ObjectId or missing-resource responses.

### Fix Implemented
Expanded and structured the REST routes across `backend/app.js`, `backend/routes/logs.js`, and `backend/routes/goals.js`:

- **Study Logs (`/api/logs`):**
  - Preserved `POST /api/logs` (`201`) and `GET /api/logs` (`200`).
  - Added `GET /api/logs/:id` (`200`) and `DELETE /api/logs/:id` (`200`).
- **Study Goals (`/api/goals`):**
  - Added `POST /api/goals` (`201`), `GET /api/goals` (`200`), `GET /api/goals/:id` (`200`), `PATCH /api/goals/:id` (`200`), and `DELETE /api/goals/:id` (`200`).
- **Status Codes & Error Handling:**
  - Returns `400` JSON errors for invalid MongoDB ObjectIds (`backend/utils/validation.js`) and invalid request payloads.
  - Returns `404` JSON errors when a requested or target `StudyLog` / `StudyGoal` ID does not exist (and for unknown endpoints).
