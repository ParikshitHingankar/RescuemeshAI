# 🛡️ RescueMesh AI — Disaster Response Platform

## Project Structure

```
RescueAi/
├── index.html       ← Main frontend (open in browser)
├── style.css        ← All styles
├── app.js           ← Frontend JavaScript
├── server.js        ← Node.js + Express backend
├── package.json     ← Backend dependencies
├── data/            ← Auto-created by backend (stores JSON data)
└── README.md
```

## How to Run

### Option A — Frontend Only (No backend needed)
1. Open `index.html` directly in your browser (VS Code Live Server works great)
2. All data is saved in browser localStorage
3. Sign up → Login → Use all features

### Option B — With Backend (Full stack)
1. Install Node.js from https://nodejs.org if not already installed
2. Open terminal in project folder
3. Run:
   ```
   npm install
   node server.js
   ```
4. Open `index.html` in your browser
5. Backend runs at `http://localhost:3000`

## Features (Cleaned — No Fake Data)

- ✅ Sign Up / Login with role selection (Citizen / Volunteer / Authority)
- ✅ SOS Alert form — saves real submission
- ✅ Disaster response guides (Earthquake, Flood, Fire, Cyclone, Tsunami, Accident)
- ✅ Volunteer registration form
- ✅ Emergency contacts (call-ready)
- ✅ Location sharing form
- ✅ AI Chat assistant (rule-based, no fake AI claims)
- ✅ Quick SOS modal from navbar
- ✅ All submitted data saved (localStorage or backend JSON files)

## API Endpoints (Backend)

| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/signup | Register new user |
| POST | /api/login | Login |
| POST | /api/sos | Submit SOS alert |
| GET | /api/sos | Get recent alerts |
| POST | /api/volunteer | Register volunteer |
| GET | /api/volunteer | List volunteers |
| POST | /api/location | Share location |
| GET | /api/health | Health check |

## Team Tech Yantra — Google Developer Hackathon 2024
