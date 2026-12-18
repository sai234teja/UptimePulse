# Code0 AI Development Log

I used the Code0 VS Code extension (`frigga.code0`) in three parts of this project. For each one, this log records what I asked, what I adopted or rejected, what I verified myself, and the outcome.

---

## Activity 1: Backend architecture and folder layering

- **What I asked Code0:** To explain the responsibilities of `config`, `models`, `routes`, `controllers`, `services` and `middleware`, and to suggest files for the `Monitor`, `Check` and `Incident` entities.
- **How Code0 helped:** It explained the layering rule `routes -> controllers -> services -> models` and recommended keeping probe execution in a `services/` layer so controllers stay thin.
- **What I adopted:** The layering rule; `Monitor.js`, `Check.js` and `Incident.js` in `models/`; a central `errorHandler.js` in `middleware/`; the health-check logic in `services/`.
- **What I did not adopt:** Code0 also suggested three separate service files (`Monitor.service.js`, `Check.service.js`, `Incident.service.js`) plus `authMiddleware.js`, `validateMiddleware.js` and `requestLogger.js`. I kept the service logic together in `healthChecker.js` and left out authentication and the extra middleware to keep the project small for the 72-hour limit. Authentication is listed under Known Limitations in the README.
- **Outcome:** A fixed backend folder structure, the database config and the three Mongoose models.

---

## Activity 2: Health checker and incident lifecycle (`backend/services/healthChecker.js`)

- **What I asked Code0:** [CONFIRM: write in one line what you asked Code0 here, for example to help write or review `checkMonitor()` and the incident open/resolve logic. Delete this note afterwards.]
- **What the code does:** `checkMonitor()` sends a real HTTP/HTTPS request with a 5 second timeout, saves a `Check` record (status, status code, latency), updates the `Monitor` snapshot, and opens an `OPEN` incident when a monitor goes down or marks it `RESOLVED` when it recovers.
- **Fixes I made after reviewing the code:**
  - Moved the `isBlockedHost()` check inside `checkMonitor()` so every request, including the scheduled ones, re-checks the host first. Before this, a monitor that was already saved was never re-checked.
  - Added a partial unique index on `Incident` (`{ monitorId, status }` where `status` is `OPEN`) and handling for MongoDB error `E11000`, so two checks running at the same time cannot create two `OPEN` incidents for one monitor.
  - Wrapped each monitor in `runAllChecks()` in its own `try/catch`, so one failing URL does not stop the checks for the others.
- **What I verified myself:**
  - Confirmed the index `monitorId_1_status_1` exists in MongoDB Atlas.
  - Confirmed a blocked host such as `http://localhost:5000/api/health` is rejected with a clear error message (see `screenshots/ssrf-block.png`).
- **Outcome:** Monitors are checked every 60 seconds, incidents open automatically, and one bad URL does not break the batch.

---

## Activity 3: Frontend dashboard and verification

- **What I asked Code0:** To help structure the Axios API calls, the React `useEffect` polling and the status badge and table rendering in the dashboard.
- **How Code0 helped:** It suggested the shape of `api.js`, the 30 second polling effect in `App.jsx`, and a clean way to render the UP/DOWN badges.
- **What I did myself:** Built the summary cards (Total Monitors, UP, DOWN, Open Incidents), the Add Monitor form, the Monitors and Incidents tables, the error banner that clears on refresh, the SVG favicon and the page title.
- **What I verified myself:**
  - `https://github.com/sai234teja` showed UP with status 200.
  - `https://httpbin.org/status/200` showed UP, `/status/404` showed DOWN with 404, and `/status/500` showed DOWN with 500.
  - An invalid domain showed DOWN with a DNS error and no status code.
  - I compared latency against `curl.exe`: about 806 ms from curl and 799 ms in UptimePulse for the same request.
  - Background checks update the `Last Checked` time automatically.
  - `backend/.env` is ignored by Git and was not committed.
- **Outcome:** A working MERN dashboard with live status, latency and incident tracking.
