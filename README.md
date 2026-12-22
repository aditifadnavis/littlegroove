<div align="center">

# 🌱 Little Groove

**Study in focused sessions. Grow a garden from every one you finish.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-7A6FD6)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

<p align="center">
  <img src="docs/focus.svg" alt="Focus screen: timer with a growing plant, session checklist and notes" width="92%">
</p>

## Why I built it
Most Pomodoro timers feel like a chore. Little Groove turns each finished session into a small reward: a plant that joins your garden. Longer sessions have better odds of rare plants, so you're nudged to stay focused. It's a full-stack project with authentication, a relational database and a REST API.

## Features
| | |
|---|---|
| ⏱️ **Focus timer** | 15/25/45/60 minute presets or a custom duration. The plant grows as time passes. |
| ✅ **Session checklist** | Name each session. It ticks itself off when the timer completes. |
| 📝 **Notes** | Notes per session, autosaved and readable after the session ends. |
| 🪴 **Garden** | 12 plants across 4 rarities: common, uncommon, rare, legendary. |
| 📖 **Collection book** | Shows which plants you've discovered and which are still hidden. |
| 🔥 **Stats** | Sessions done, minutes focused and daily streak. |
| 🔐 **Accounts** | Register and log in with hashed passwords and JWT. |

<p align="center">
  <img src="docs/garden.svg" alt="Garden screen: planted garden and collection book" width="92%">
</p>

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, CSS |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Auth | JWT, bcrypt |

## Getting started
Requires **Node.js 18+**.

```bash
git clone https://github.com/<your-username>/little-groove.git
cd little-groove
npm run install:all
npm run dev
```
Open **http://localhost:5173**. The API runs on port 5000.

To run it as a single server with the built frontend, use `npm start` and open http://localhost:5000.

Optional environment variables: `PORT`, `JWT_SECRET` (set this in production), `DB_FILE`.

## Project structure
```
little-groove/
├── client/            React app (Focus, Garden, Auth)
│   └── src/components
├── server/            Express API
│   ├── routes/        auth.js, study.js
│   ├── middleware/    JWT auth
│   ├── db.js          SQLite schema
│   └── plants.js      Plant catalogue and drop logic
└── docs/              README images
```

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` · `/api/auth/login` | Create account / log in |
| GET | `/api/auth/me` | Current user |
| GET · POST | `/api/sessions` | List / create sessions |
| PATCH · DELETE | `/api/sessions/:id` | Edit name or notes / delete |
| POST | `/api/sessions/:id/complete` | Finish a session and roll a plant |
| GET | `/api/garden` | Owned plants and collection |
| GET | `/api/stats` | Totals and streak |

## Engineering highlights
- **Accurate timer:** it stores a fixed end timestamp instead of counting ticks, so it doesn't drift when the browser throttles background tabs.
- **Atomic completion:** marking a session done and planting the reward happen in one database transaction.
- **Data isolation:** every query is scoped by `user_id`, so users only see their own data.
- **Weighted randomness:** plant rarity uses weighted selection, shifted toward rarer plants by session length.
- **Accessible UI:** keyboard focus states, ARIA labels and reduced-motion support.

## Roadmap
- [ ] Weekly focus charts and streak calendar
- [ ] Break timers and automatic Pomodoro cycles
- [ ] Ambient lo-fi sound player
- [ ] PWA install and notification when the timer ends
- [ ] Notes search and export to Markdown/PDF
- [ ] API tests (Jest + Supertest), Docker, GitHub Actions CI
- [ ] Deployment (Render + Vercel)

## License
[MIT](LICENSE)
