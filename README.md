# UptimePulse - API Health Monitor & Incident Tracker

A lightweight MERN stack application that monitors public HTTP/HTTPS endpoints, records status codes and latency (`ms`), and automatically opens and resolves incidents when an endpoint goes down and recovers.

## Features and Functionality
- Add and delete public HTTP/HTTPS monitors
- Scheduled health checks every 60 seconds (`setInterval`) plus a manual **Check Now** button. The dashboard refreshes every 30 seconds.
- Status code, latency and last-checked time for every monitor
- Automatic incident lifecycle: an `OPEN` incident is created when a monitor goes down and marked `RESOLVED` when it recovers
- A partial unique index and `E11000` handling prevent duplicate `OPEN` incidents for the same monitor
- One failing monitor does not stop the rest of a check run
- Basic hostname-based SSRF checks that block localhost, loopback and private-network targets (not production-safe, see Known Limitations)

## Technologies Used
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), Axios
- **Frontend:** React.js (Vite), Axios, custom dark-mode CSS

## Application Architecture
- `backend/config/db.js` - MongoDB Atlas connection
- `backend/models/` - `Monitor`, `Check` and `Incident` Mongoose schemas
- `backend/services/healthChecker.js` - HTTP probe, SSRF check and incident lifecycle
- `backend/controllers/` - request handlers for monitors and incidents
- `backend/routes/` - Express REST routes
- `backend/middleware/errorHandler.js` - centralized error handling
- `backend/server.js` - entry point and 60 second scheduler
- `frontend/src/api.js` - Axios API client
- `frontend/src/App.jsx` - React dashboard (30 second polling)
- `frontend/src/App.css` - dark-mode styling
- `CODE0_LOG.md` - detailed Code0 usage and verification log

Request flow: `routes -> controllers -> services -> models`.

## API Endpoints
- `GET /api/health` - backend health check
- `GET /api/monitors` - list all monitors
- `POST /api/monitors` - add a monitor and run an immediate check
- `POST /api/monitors/:id/check` - trigger a manual check
- `GET /api/monitors/:id/checks` - recent check logs (last 20)
- `DELETE /api/monitors/:id` - delete a monitor with its checks and incidents
- `GET /api/incidents` - list incidents (supports `?status=OPEN|RESOLVED`)

## Setup and Installation Instructions
1. Clone the repository:
   `git clone https://github.com/sai234teja/UptimePulse.git`
2. Backend setup:
   - `cd backend`
   - `npm install`
   - Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB Atlas connection string (`PORT` defaults to 5000)
3. Frontend setup:
   - `cd frontend`
   - `npm install`

## Instructions to Run the Application
Open two separate terminals.

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

## Screenshots
### Live Dashboard (monitors, latency and incident count)
![UptimePulse Dashboard](screenshots/dashboard.png)

### SSRF Protection (localhost URL rejected)
![SSRF Block Error](screenshots/ssrf-block.png)

## AI Development Experience (Code0)
I used the **Code0 VS Code extension (`frigga.code0`)** as an engineering assistant. I reviewed what it suggested, adopted some parts, rejected others, and tested the result myself. The full record, including what I did not adopt, is in [`CODE0_LOG.md`](CODE0_LOG.md).

Specific tasks where I used Code0:
1. **Backend architecture:** asked Code0 to explain the folder responsibilities and suggest files for the three entities. I adopted the `routes -> controllers -> services -> models` layering and kept the service logic in one file instead of its suggested three, and left out its auth and extra middleware suggestions.
2. **Health checker and incident lifecycle:** `healthChecker.js`. I then added the per-request SSRF re-check, the partial unique index with `E11000` handling, and per-monitor error isolation myself after reviewing the code.
3. **Frontend dashboard:** structure of the Axios calls, the `useEffect` polling and the status badge rendering. I built the rest of the UI and verified it against real endpoints.

## Testing
All tests below were done manually against the running app and MongoDB Atlas.

| Test | Expected | Result |
|---|---|---|
| Add `https://github.com/sai234teja` | UP, status 200 | Pass |
| Add `https://httpbin.org/status/200` | UP, status 200 | Pass |
| Add `https://httpbin.org/status/404` | DOWN, status 404 | Pass |
| Add `https://httpbin.org/status/500` | DOWN, status 500, `OPEN` incident | Pass |
| Add an invalid domain | DOWN, DNS error, no status code | Pass |
| Add `http://localhost:5000/api/health` | Rejected with a clear error | Pass |
| Compare latency with `curl.exe` | Similar values | About 806 ms (curl) vs 799 ms (UptimePulse) |
| Wait for the scheduled check | `Last Checked` updates automatically | Pass |
| Check Atlas indexes | `monitorId_1_status_1` partial unique index exists | Pass |
| Check Git | `backend/.env` not committed | Pass |

There are no automated tests yet.

## Known Limitations
- No authentication or multi-user accounts (single-workspace MVP).
- Scheduled checks run with `setInterval` inside the single Node.js process. A slow batch can overlap the next run, and a production version would use a queue or worker.
- **SSRF protection is basic and not production-safe.** It checks hostname strings only. It does not resolve DNS before connecting (so a public hostname pointing to a private address would pass), and it does not cover IPv6 or CGNAT ranges. Redirects are not followed.
- The same URL can be added as more than one monitor.
- Check history is never trimmed, so the `checks` collection grows without limit.
- An invalid monitor ID in `/api/monitors/:id` returns 500 instead of 400.
- No UI to edit an existing monitor's URL.
- No automated test suite.
