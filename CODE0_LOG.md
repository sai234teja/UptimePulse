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
