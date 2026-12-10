# AGENTS.md — Listify Project Guide

Guidance for AI coding agents working on **Listify** (MERN Stack Task Management Application).

---

## 1. Project Context & Docs

Before making changes, consult the project documentation:
- [README.md](./README.md) — Setup, environment variables, API endpoints, deployment.
- [doc/PRD.md](./doc/PRD.md) — Functional requirements, data models, acceptance criteria.
- [doc/ARCHITECTURE.md](./doc/ARCHITECTURE.md) — System architecture, Vercel serverless + CDN topology, auth flow.
- [doc/design.md](./doc/design.md) — Figma-aligned design tokens, `Poppins` typography, colors, and screen specs.

---

## 2. Repository Structure

```text
listify/
├── api/index.js        # Vercel serverless entrypoint (DB connect + Express app)
├── client/             # React (Vite) + Tailwind CSS SPA
├── server/             # Node.js + Express + Mongoose API
├── doc/                # PRD.md, ARCHITECTURE.md, design.md
├── vercel.json         # Single-origin Vercel routing
└── README.md
```

---

## 3. Coding & Architecture Rules

### Backend (`server/`)
- **Separation of concerns:** Keep routes (`routes/`), validation (`middleware/validate.js`), auth (`middleware/authMiddleware.js`), business logic (`controllers/`), and schemas (`models/`) cleanly separated.
- **Dual-mode Express:** `server/src/app.js` MUST export the configured Express `app` without calling `app.listen()`. `server/src/server.js` handles `app.listen()` for local dev; `api/index.js` wraps `app` for Vercel Serverless.
- **Database connection:** Always use the cached connector in `server/src/config/db.js` (`global._mongooseCache`) so serverless invocations reuse connections.
- **Security:**
  - Hash passwords with `bcrypt` in the `User` model; keep `password` `select: false`.
  - Protect all `/api/tasks` and `/api/auth/me` routes with `authMiddleware` (`Authorization: Bearer <token>`).
  - Enforce resource ownership (`task.user.toString() === req.user.id`) on every read/update/delete by ID.
  - Validate inputs and MongoDB `ObjectId` params; return consistent JSON errors via `errorHandler`.
  - Never hardcode secrets or commit `.env` files.

### Frontend (`client/`)
- **Routing & Guards:** Use React Router with `ProtectedRoute` (`/`, `/tasks/new`, `/tasks/:id/edit`), `PublicRoute` (`/login`, `/register`), and a `*` `NotFound` page.
- **API & Auth:** Use the shared Axios instance (`src/api/axios.js`) which attaches `Bearer <token>` from `localStorage` and handles `401` responses globally.
- **UX & Design:**
  - Follow [doc/design.md](./doc/design.md) (`Poppins` font, `#1877F2` brand blue, Figma layouts, pastel task card swatches, Light/Dark mode).
  - Use `react-toastify` for all user-facing success and error notifications.
  - Keep all views mobile-responsive (collapsible sidebar drawer below `lg`).

---

## 4. Verification Checklist

Before concluding any implementation task:
1. Run backend checks/tests (and verify `/api/health`, auth, and task CRUD endpoints).
2. Run `cd client && npm run build` to ensure zero Vite/Tailwind/JSX build errors.
3. Verify no secrets or `.env` files are staged/committed.
