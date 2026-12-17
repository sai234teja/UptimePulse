# UptimePulse - API Health Monitor & Incident Tracker

A lightweight MERN stack application for monitoring public HTTP/HTTPS endpoints, logging check latency, and automatically tracking incidents when endpoints go down.

## Tech Stack
- Backend: Node.js, Express.js, Mongoose (MongoDB Atlas), Axios
- Frontend: React.js (Vite), Axios, Custom Dark-Mode CSS

## Project Structure
- backend/config/db.js - MongoDB Atlas connection
- backend/models/ - Monitor, Check, Incident schemas
- backend/services/healthChecker.js - HTTP probe, SSRF block, and incident logic
- backend/controllers/ - Request handlers
- backend/routes/ - Express API routes
- backend/middleware/errorHandler.js - Centralized error handler
- backend/server.js - Entry point and 60s scheduled checks
- frontend/src/api.js - Axios API client
- frontend/src/App.jsx - Dashboard UI
- CODE0_LOG.md - CodeZero (Code0) AI usage & verification log

## Key Features
- Add and delete public HTTP/HTTPS monitors
- Automatic background checks every 60 seconds + manual Check Now
- Latency (ms) and HTTP status code tracking
- Automatic incident lifecycle (OPEN on failure, RESOLVED on recovery)
- Basic SSRF protection blocking localhost, loopback, and private IP ranges

## API Endpoints
- GET /api/health
- GET /api/monitors
- POST /api/monitors
- POST /api/monitors/:id/check
- GET /api/monitors/:id/checks
- DELETE /api/monitors/:id
- GET /api/incidents

## Local Setup
1. Backend: cd backend -> npm install -> create .env with PORT=5000 and MONGO_URI -> npm run dev
2. Frontend: cd frontend -> npm install -> npm run dev (http://localhost:5173)

## Known Limitations
- No authentication/user accounts (single-workspace MVP).
- Scheduled checks run via setInterval inside the single Node.js process.
- Basic hostname SSRF check without DNS rebinding protection.
