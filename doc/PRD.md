# Product Requirements Document (PRD): Listify

**Version:** 1.0  
**Stack:** MERN (MongoDB, Express.js, React, Node.js)  
**Target Deployment:** Vercel (Frontend on Edge CDN + Express `/api/*` Serverless Functions with Cached Mongoose Connection)

---

## 1. Product Overview

**Listify** is a full-stack, mobile-responsive task management web application with secure JWT authentication. It combines a clean, modern productivity UI (matching the Listify Figma design) with robust REST APIs, real-time search and status filtering, and toast feedback.

### Goals
- Provide secure user registration, login, and logout using `bcrypt` and JWT (`Authorization: Bearer <token>`).
- Enable full CRUD operations on tasks (`title`, `description`, `status`, plus Figma metadata like `color`, `tag`, and `repeat`).
- Deliver a fast, single-origin production experience on Vercel with zero CORS preflight overhead and no free-tier cold-sleep delays.
- Meet all evaluation criteria: clean code structure, proper React/Express patterns, secure auth, input validation, error handling, and polished UI/UX.

---

## 2. Architecture & Project Structure

```text
listify/
├── client/                  # React (Vite) + Tailwind CSS
│   └── src/
│       ├── api/             # Axios instance (JWT interceptor) & endpoint helpers
│       ├── components/      # Sidebar, TopBar, TaskCard, FilterBar, ProtectedRoute
│       ├── context/         # AuthContext (user, token, login/logout) & ThemeContext
│       ├── pages/           # Login, Register, Dashboard, TaskForm (New/Edit), NotFound
│       └── App.jsx          # React Router + ToastContainer
├── server/                  # Node.js + Express + Mongoose
│   └── src/
│       ├── config/          # Cached MongoDB connection (serverless-safe)
│       ├── controllers/     # authController.js, taskController.js
│       ├── middleware/      # authMiddleware.js (JWT), errorHandler.js, validate.js
│       ├── models/          # User.js, Task.js
│       ├── routes/          # authRoutes.js, taskRoutes.js
│       ├── app.js           # Express app (exported for Vercel & server.js)
│       └── server.js        # Local dev / persistent Node server entry
├── api/
│   └── index.js             # Vercel serverless entry wrapping server/src/app.js
├── vercel.json              # Routing (/api/* -> serverless, /* -> client/dist)
├── PRD.md                   # This document
└── README.md                # Setup, env vars, API docs, deployment guide
```

---

## 3. Functional Requirements

### 3.1 Authentication & User Management
| ID | Requirement | Details |
| :--- | :--- | :--- |
| **AUTH-1** | **Register** | Users register with `name`, `email`, and `password`. Passwords are hashed with `bcrypt`. Duplicate emails return `409 Conflict`. Auto-logs in and redirects to Dashboard. |
| **AUTH-2** | **Login** | Users log in with `email` and `password`. Returns a signed JWT (`7d` expiry) + sanitized user profile. Invalid credentials return `401 Unauthorized`. |
| **AUTH-3** | **Logout** | Clears JWT from `localStorage` and resets auth state, redirecting to `/login`. |
| **AUTH-4** | **Route Protection** | Backend middleware verifies `Authorization: Bearer <token>` on all `/api/tasks` routes and `/api/auth/me`. Frontend `ProtectedRoute` redirects unauthenticated users to `/login`. |
| **AUTH-5** | **Auto-Logout on 401** | Axios response interceptor catches `401` responses, clears stale token, shows a toast, and redirects to `/login`. |

### 3.2 Task Management (CRUD + Bonus Features)
| ID | Requirement | Details |
| :--- | :--- | :--- |
| **TASK-1** | **Create Task** | Authenticated users create tasks via the **New Task** view (`/tasks/new`): `title` (required), `description` (optional), `status` (default `todo`), `color` (card swatch), `tag` (e.g., `Daily Routine`, `Study`), and `repeat` schedule. |
| **TASK-2** | **Read / List Tasks** | Dashboard (`/`) lists only the logged-in user's tasks, sorted by newest/updated. Sidebar displays live counts for `Today` / total tasks and tag lists (`Daily Routine`, `Study`, etc.). |
| **TASK-3** | **Update Task** | Users can toggle task completion directly from the card checkbox, change status (`todo`, `in-progress`, `done`), or edit full task details (`/tasks/:id/edit`). |
| **TASK-4** | **Delete Task** | Users can delete a task with a confirmation step. Ownership is enforced on the backend (`task.user === req.user.id`). |
| **TASK-5** | **Search (Bonus)** | Live search bar on the Dashboard filters tasks by `title` or `description` (supported via `GET /api/tasks?search=...`). |
| **TASK-6** | **Status & Tag Filter (Bonus)** | Filter pills on the Dashboard (`All`, `To Do`, `In Progress`, `Done`) + sidebar tag filtering (`GET /api/tasks?status=...&tag=...`). |
| **TASK-7** | **Toast Notifications (Bonus)** | `react-toastify` displays clear success/error feedback for registration, login, logout, task creation, updates, deletions, and validation/API errors. |

---

## 4. UI/UX & Design Specifications (Aligned with Figma)

### Screens
1. **Register (`/register`) & Login (`/login`)**
   - Top navbar with **Listify** brand logo and navigation links.
   - Subtle blue wave background with a centered frosted/clean card (`Name`, `Email`, `Password`, primary CTA button, and link to switch between Login/Register).
   - Social login icons (if displayed) show a clean *"Social login coming soon"* toast rather than failing silently.
2. **Dashboard — To Do List (`/`)**
   - **Left Sidebar (collapsible drawer on mobile):** Listify logo, interactive mini calendar widget, `Tasks` summary (`Today` + count), and `Lists` (tag filters with live counts).
   - **Top Bar:** Mobile menu button, **Light/Dark mode toggle** (moon/sun icon), notification indicator, and **User Avatar menu** with user info + **Logout**.
   - **Main Content:** Search bar + Status filter pills (`All`, `To Do`, `In Progress`, `Done`), colored task cards with checkbox, title, description preview, status badge, tag pill, and edit/delete actions.
   - **Floating Action Button (`+`):** Bottom-right button navigating to **New Task**.
3. **New / Edit Task (`/tasks/new`, `/tasks/:id/edit`)**
   - Shares the Dashboard sidebar & top bar.
   - Clean inputs for `Name your new task` (Title) and `Describe your new task` (Description).
   - **Status** selector (`To Do`, `In Progress`, `Done`).
   - **Card Color** swatch picker (12 curated pastel/vibrant colors).
   - **Repeat** toggle & cycle selector (`Daily`, `Weekly`, `Monthly`, weekdays).
   - **Tag** selector (`Daily Routine`, `Study`, or custom tag).
   - Floating `✓` button at bottom-right to save.
4. **Not Found (`*`)**
   - Styled 404 page matching Listify's wave/card aesthetic with a button back to Dashboard/Login.

---

## 5. Data Models (MongoDB + Mongoose)

### `User`
- `name`: `String`, required, trimmed
- `email`: `String`, required, unique, lowercase, trimmed
- `password`: `String`, required, min length 6, hashed via `bcrypt` pre-save hook (`select: false` by default)
- `timestamps`: `createdAt`, `updatedAt`

### `Task`
- `user`: `ObjectId` (ref `User`), required, indexed
- `title`: `String`, required, trimmed, max 120 chars
- `description`: `String`, default `""`, trimmed, max 1000 chars
- `status`: `String`, enum `['todo', 'in-progress', 'done']`, default `'todo'`
- `dueDate`: `String` (`YYYY-MM-DD`, indexed), defaults to current local date
- `color`: `String`, default `'#FEF08A'` (hex swatch from Figma palette)
- `tag`: `String`, default `''`, trimmed
- `repeat`: `{ enabled: Boolean, frequency: 'daily' | 'weekly' | 'monthly', days: [String] }`
- `timestamps`: `createdAt`, `updatedAt`

---

## 6. REST API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check & DB status |
| `POST` | `/api/auth/register` | Public | Register user, return `{ user, token }` |
| `POST` | `/api/auth/login` | Public | Authenticate user, return `{ user, token }` |
| `GET` | `/api/auth/me` | JWT | Get current authenticated user |
| `GET` | `/api/tasks` | JWT | List user's tasks (`?search=`, `?status=`, `?tag=`, `?date=YYYY-MM-DD`) |
| `POST` | `/api/tasks` | JWT | Create a new task |
| `GET` | `/api/tasks/:id` | JWT | Get single task (owner only) |
| `PATCH` | `/api/tasks/:id` | JWT | Update task fields/status (owner only) |
| `DELETE` | `/api/tasks/:id` | JWT | Delete task (owner only) |

---

## 7. Security, Validation & Error Handling

- **Password Hashing:** `bcrypt` with salt rounds (`10`).
- **JWT Verification:** `authMiddleware` extracts `Bearer <token>`, verifies signature with `JWT_SECRET`, and attaches `req.user`.
- **Input Validation:** Request body & MongoDB `ObjectId` param validation returning `400 Bad Request` with clear field messages.
- **Centralized Error Handler:** Express error middleware formats Mongoose validation errors, duplicate key errors (`11000`), and cast errors cleanly without leaking stack traces in production.
- **HTTP Hardening:** `helmet` security headers and environment-aware `cors`.

---

## 8. Acceptance Criteria

- [ ] User can register, log in, stay authenticated on refresh, and log out.
- [ ] Unauthenticated requests to `/api/tasks` return `401`; protected frontend routes redirect to `/login`.
- [ ] User can create, read, update (including status toggle), and delete only their own tasks.
- [ ] Search and status/tag filtering work accurately on the Dashboard.
- [ ] Toast notifications fire for all key user actions and errors.
- [ ] UI matches the Listify Figma screens on desktop and adapts cleanly on mobile.
- [ ] Application builds cleanly and deploys to Vercel (`client` + `/api/*` serverless) with `.env.example` and `README.md` documented.
