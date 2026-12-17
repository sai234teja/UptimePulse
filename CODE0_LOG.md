# CodeZero (Code0) AI Development Log

### Activity 1: Backend Architecture & Folder Planning
- **Prompt asked:** Asked CodeZero to explain the responsibilities of `config`, `models`, `routes`, `controllers`, `services`, and `middleware` for UptimePulse and suggest files for `Monitor`, `Check`, and `Incident`.
- **How CodeZero helped:** Mapped out the `routes -> controllers -> services` layering rule, recommended placing scheduled probe execution inside `services/`, and suggested feature-agnostic middleware (`errorHandler.js`, `validateMiddleware.js`, `requestLogger.js`).
- **What I independently verified:** Verified that putting probe/ping logic in a service keeps controllers thin and testable. Decided to skip `authMiddleware.js` for this MVP to stay focused on core monitoring within the 72-hour deadline (will list authentication under Known Limitations).
- **Final outcome:** Locked the backend MVC folder structure and created the database config and Mongoose models.

### Activity 2: Full-Stack Integration & Security Verification
- **What was built:** Connected the React (Vite + Axios) dashboard to the Express + MongoDB Atlas backend with MVC layering (`config`, `models`, `controllers`, `routes`, `services`, `middleware`).
- **Verification & testing performed:**
  - Verified live UP check (`https://api.github.com` → HTTP 200, latency recorded).
  - Verified DOWN detection and automatic `OPEN` incident creation (`https://httpstat.us/500`).
  - Verified basic SSRF protection blocking `http://localhost:5000/api/health`.
- **Known limitations documented:** No user authentication/multi-tenancy in this MVP, and scheduled checks run via `setInterval` inside the single Node process (would move to a dedicated queue/worker in production).

### Activity 3: Frontend Dashboard, Live Polling & Edge-Case Validation
- **What was built:** Built the React (Vite + Axios) dashboard (`api.js`, `App.jsx`, `App.css`) with summary stat cards, Add Monitor form, Monitors table, and Incidents tracker.
- **How Code0 helped:** Helped structure Axios API calls, React `useEffect` polling, and clean status badge/table rendering.
- **Independent verification performed:**
  - Confirmed live latency (`ms`) updates across multiple real public APIs (`GitHub API`, `Google`, `HTTPBin`, `JSONPlaceholder`).
  - Verified background `setInterval` checks updating `Last Checked` timestamps automatically.
  - Confirmed `backend/.env` is excluded by `.gitignore` before committing to GitHub.
- **Outcome:** End-to-end working MERN dashboard with real-time status, incident tracking, and clean repository documentation.
