# UptimePulse - API Health Monitor & Incident Tracker

A lightweight MERN stack application built for monitoring public HTTP/HTTPS endpoints, logging check latency (`ms`), and automatically tracking incidents when endpoints go down.

## Features and Functionality
- Add and delete public HTTP/HTTPS monitors
- The backend performs scheduled health checks every 60 seconds (`setInterval`) + manual **Check Now**. The frontend refreshes dashboard data every 30 seconds to display the latest recorded results.
- Live HTTP status code and latency (`ms`) tracking
- Automatic incident lifecycle: opens an `OPEN` incident on failure and marks it `RESOLVED` on recovery
- Basic SSRF protection blocking `localhost`, loopback, and private IP ranges

## Technologies Used
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), Axios
- **Frontend:** React.js (Vite), Axios, Custom Dark-Mode CSS

## Application Architecture
- `backend/config/db.js` - MongoDB Atlas connection
- `backend/models/` - `Monitor`, `Check`, and `Incident` Mongoose schemas
- `backend/services/healthChecker.js` - HTTP probe, SSRF protection, and incident lifecycle engine
- `backend/controllers/` - Request handlers for monitors and incidents
- `backend/routes/` - Express REST API routes
- `backend/middleware/errorHandler.js` - Centralized error handling
- `backend/server.js` - Entry point and 60s background check scheduler
- `frontend/src/api.js` - Axios API client
- `frontend/src/App.jsx` - React dashboard UI (30s auto-refresh polling)
- `frontend/src/App.css` - Dark-mode responsive styling
- `CODE0_LOG.md` - Detailed Code0 AI usage and verification log

## API Endpoints
- `GET /api/health` - Backend health check
- `GET /api/monitors` - List all monitors
- `POST /api/monitors` - Add a new monitor and run an immediate check
- `POST /api/monitors/:id/check` - Trigger a manual check
- `GET /api/monitors/:id/checks` - Get recent check logs
- `DELETE /api/monitors/:id` - Delete monitor and associated logs
- `GET /api/incidents` - List all incidents (supports `?status=OPEN|RESOLVED`)

## Setup and Installation Instructions
1. Clone the repository:
   `git clone https://github.com/sai234teja/UptimePulse.git`
2. Backend setup:
   - `cd backend`
   - `npm install`
   - Create `backend/.env` with `PORT=5000` and `MONGO_URI=<your_mongodb_atlas_uri>`
3. Frontend setup:
   - `cd frontend`
   - `npm install`

## Instructions to Run the Application
1. Start Backend (PowerShell terminal 1, runs on `http://localhost:5000`):
   ```powershell
   cd backend
   npm run dev
   ```
2. Start Frontend (PowerShell terminal 2, runs on `http://localhost:5173`):
   ```powershell
   cd frontend
   npm run dev
   ```

## Screenshots
### Live Dashboard (Monitors, Latency & Auto-Incident)
![UptimePulse Dashboard](screenshots/dashboard.png)

### SSRF Protection Verification
![SSRF Block Error](screenshots/ssrf-block.png)

## AI Development Experience (Code0)
I used the **Code0 VS Code Extension (`frigga.code0`)** as an engineering assistant during architecture setup, API/service implementation, frontend integration, and verification. Every generated snippet was independently run, tested against live endpoints and MongoDB Atlas, and validated for security and error handling. See `CODE0_LOG.md` for full details.

### Specific Tasks Where Code0 Was Used
1. **Backend MVC & Database Setup:** Structured Express routes, controllers, Mongoose models (`Monitor`, `Check`, `Incident`), and MongoDB Atlas integration; independently verified with `/api/health` and `/api/monitors`.
2. **Health Checker Service & SSRF Validation:** Designed the HTTP probe, automatic `OPEN`/`RESOLVED` incident creation logic, and basic SSRF blocking; independently verified using `https://api.github.com` (UP), `https://httpstat.us/500` (DOWN + incident), and `http://localhost:5000/api/health` (blocked).
3. **React Dashboard & Live Polling:** Built `api.js`, `App.jsx`, and dark-mode styles with Axios integration and `useEffect` polling; independently verified live latency changes and 60s background check updates across real public APIs.

## Known Limitations
- No authentication or multi-user accounts (single-workspace MVP).
- Scheduled checks run via `setInterval` inside the single Node.js process (would move to a dedicated queue/worker in production).
- Basic hostname SSRF check without DNS rebinding protection.
- **SSRF Protection Scope (Not Production-Safe):** Validation currently checks hostname strings only. It does **not** perform DNS resolution before connecting, does **not** revalidate redirect targets (`maxRedirects: 3`), and does **not** cover all private/link-local IP ranges (e.g., IPv6/CGNAT).
- No UI edit button for modifying an existing monitor URL directly.


