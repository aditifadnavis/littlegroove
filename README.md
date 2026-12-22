# 🌱 Little Groove

A study companion web app. Plan study sessions, focus with a Pomodoro-style timer, take notes, and watch a garden grow: every finished session plants something new.

## Features
- **Focus timer** with preset (15/25/45/60) or custom duration. The plant on screen grows as time passes.
- **Session checklist**: name each session, tick it off automatically when the timer completes.
- **Notes per session**, autosaved, and viewable after the session ends.
- **Garden**: 12 plant types across 4 rarities (common, uncommon, rare, legendary). Longer sessions raise the odds of rarer plants.
- **Collection book** showing which plants you've discovered.
- **Stats**: sessions done, minutes focused, daily streak.
- **Auth**: register/login with hashed passwords and JWT.

## Tech stack
| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, plain CSS |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Auth | JWT + bcrypt |

## Run locally
Requires Node.js 18+.

```bash
npm run install:all     # installs root, server and client dependencies
npm run dev             # API on :5000, web app on http://localhost:5173
```

Production-style (single server serving the built React app):

```bash
npm run install:all
npm start               # http://localhost:5000
```

Environment variables (optional): `PORT`, `JWT_SECRET` (set this in production), `DB_FILE`.

## API
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create account / log in |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/sessions` | List / create sessions |
| PATCH/DELETE | `/api/sessions/:id` | Edit name or notes / delete |
| POST | `/api/sessions/:id/complete` | Finish session, roll a plant |
| GET | `/api/garden` | Owned plants + collection |
| GET | `/api/stats` | Totals and streak |

## Project structure
```
server/   Express API, SQLite schema, plant drop logic (plants.js)
client/   React app (Focus, Garden, Auth components)
```

## Design decisions (good interview talking points)
- The timer stores a fixed **end timestamp**, so it stays accurate even when the browser throttles background tabs.
- Completing a session and planting the plant happen in one **database transaction**.
- Every query is scoped by `user_id`, so users can only access their own data.
- Rarity uses **weighted random selection**, adjusted by session length.

## Ideas for next versions
- Focus-time charts (weekly bar chart) and a heatmap calendar
- Spotify/lo-fi ambient sound player
- Break timer (5/15 min) and auto-cycling Pomodoro rounds
- Friends and shared gardens, leaderboards
- Export notes as PDF/Markdown; search across notes
- PWA install + notifications when the timer ends
- Tests (Jest + Supertest for the API, Vitest for the UI) and Docker + CI with GitHub Actions
- Deploy: Render/Railway (API) + Vercel (client), or one container

## License
MIT
