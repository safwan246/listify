# System Architecture: Listify

This document describes the technical architecture, module boundaries, data flow, and deployment topology of **Listify** (MERN Stack Task Management Application).

---

## 1. High-Level Deployment & Request Flow

Listify uses a **single-origin Vercel deployment** for maximum free-tier performance:
- Static React assets are served globally from **Vercel Edge CDN**.
- API requests (`/api/*`) are routed to **Vercel Serverless Functions** running the Express application, eliminating cross-origin CORS preflight round-trips and avoiding Render-style cold-sleep delays.
- The **Mongoose connection is cached** across serverless invocations (`global._mongooseCache`) to reuse open MongoDB Atlas sockets.

```mermaid
flowchart LR
    User["Browser (React SPA)"] -->|"/* (Static Assets)"| CDN["Vercel Edge CDN (client/dist)"]
    User -->|"/api/* (Same-Origin REST)"| Fn["Vercel Serverless (api/index.js)"]
    Fn --> Express["Express App (server/src/app.js)"]
    Express --> Auth["JWT Auth & Validation Middleware"]
    Auth --> Ctrl["Controllers (auth / task)"]
    Ctrl --> DBConn["Cached Mongoose Connection"]
    DBConn --> Atlas[("MongoDB Atlas")]
```

---

## 2. Repository & Module Structure

```text
listify/
├── api/
│   └── index.js                 # Vercel serverless entrypoint (connects DB + exports Express app)
├── client/                      # React (Vite) + Tailwind CSS SPA
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── api/
│       │   ├── axios.js         # Axios instance, Bearer token injection, 401 interceptor
│       │   ├── authApi.js       # register, login, getMe
│       │   └── taskApi.js       # getTasks, getTaskById, createTask, updateTask, deleteTask
│       ├── components/
│       │   ├── ProtectedRoute.jsx
│       │   ├── PublicRoute.jsx
│       │   ├── Sidebar.jsx      # Listify brand, mini calendar, Today/Lists tag filters
│       │   ├── TopBar.jsx       # Mobile drawer toggle, theme toggle, user menu + logout
│       │   ├── FilterBar.jsx    # Search input + status filter pills
│       │   ├── TaskCard.jsx     # Colored task card, checkbox, status badge, edit/delete
│       │   ├── MiniCalendar.jsx # Interactive calendar widget in sidebar
│       │   └── BrandLogo.jsx    # Listify SVG logo + AuthWaveBackground
│       ├── context/
│       │   ├── AuthContext.jsx  # user, token, login, register, logout, loading
│       │   └── ThemeContext.jsx # light/dark mode persisted in localStorage
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx    # To Do List view + floating '+' CTA
│       │   ├── TaskForm.jsx     # New Task & Edit Task (color, repeat, tag, status)
│       │   └── NotFound.jsx     # 404 page
│       ├── App.jsx              # Routes + ToastContainer
│       ├── main.jsx
│       └── index.css
├── server/                      # Node.js + Express + Mongoose
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── db.js            # Serverless-safe cached Mongoose connector
│       ├── controllers/
│       │   ├── authController.js
│       │   └── taskController.js
│       ├── middleware/
│       │   ├── authMiddleware.js # Verifies JWT Bearer token -> attaches req.user
│       │   ├── validate.js       # Request payload & ObjectId validation
│       │   └── errorHandler.js   # Centralized JSON error formatter + 404 handler
│       ├── models/
│       │   ├── User.js
│       │   └── Task.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── taskRoutes.js
│       ├── app.js               # Express app (helmet, cors, json, routes, errorHandler)
│       └── server.js            # Local dev / persistent Node server (app.listen)
├── vercel.json                  # Rewrites /api/* -> /api/index.js and /* -> /index.html
├── PRD.md
├── ARCHITECTURE.md
└── README.md
```

---

## 3. Authentication & Request Lifecycle

1. **Registration / Login:**
   - Client sends credentials to `/api/auth/register` or `/api/auth/login`.
   - `authController` validates input, hashes/verifies password with `bcrypt`, and signs a JWT (`{ id: user._id }`, `7d` expiry).
   - Client stores the token in `localStorage` and updates `AuthContext`.
2. **Authenticated Requests:**
   - Axios request interceptor reads the token from `localStorage` and sets `Authorization: Bearer <token>`.
   - `authMiddleware` verifies the JWT signature and attaches `req.user` (without password).
3. **Token Expiry / Unauthorized (`401`):**
   - Axios response interceptor clears `localStorage`, resets auth state, shows a toast notification, and redirects to `/login`.

```mermaid
sequenceDiagram
    participant C as React Client
    participant A as Axios Interceptor
    participant E as Express API
    participant M as authMiddleware
    participant D as MongoDB

    C->>A: POST /api/auth/login
    A->>E: Credentials
    E->>D: Find user & compare bcrypt hash
    D-->>E: Valid user
    E-->>C: 200 { user, token }
    C->>C: Save token in localStorage

    C->>A: GET /api/tasks?status=todo
    A->>E: Header: Authorization Bearer <token>
    E->>M: Verify JWT
    M->>E: Attach req.user
    E->>D: Task.find({ user: req.user.id, status: 'todo' })
    D-->>E: User's tasks
    E-->>C: 200 { tasks }
```

---

## 4. Backend Layering & Responsibilities

| Layer | Responsibility |
| :--- | :--- |
| **Routes** (`routes/*.js`) | Maps HTTP verbs & paths using `express.Router()`, wires middleware and controllers. |
| **Middleware** (`middleware/*.js`) | JWT verification (`authMiddleware`), input & `ObjectId` validation (`validate`), and centralized error handling (`errorHandler`). |
| **Controllers** (`controllers/*.js`) | Business logic, ownership checks (`task.user.toString() === req.user.id`), query building (`search`, `status`, `tag`), and HTTP responses. |
| **Models** (`models/*.js`) | Mongoose schemas, `bcrypt` pre-save password hashing, `comparePassword` instance method, and query indexes. |
| **DB Config** (`config/db.js`) | Caches the Mongoose connection promise on `global` so serverless cold/warm invocations share connections cleanly. |

---

## 5. Database Schema & Indexing

- **`User` Collection:**
  - `email`: unique index (lowercase, trimmed) for fast login & duplicate checks.
  - `password`: `select: false` by default so user queries never leak password hashes.
- **`Task` Collection:**
  - `user`: `ObjectId` ref `User`, indexed.
  - Compound index `{ user: 1, status: 1, createdAt: -1 }` for fast per-user dashboard queries, status filtering, and newest-first sorting.
  - Fields: `title`, `description`, `status` (`todo` | `in-progress` | `done`), `color`, `tag`, `repeat` (`enabled`, `frequency`, `days`), `timestamps`.

---

## 6. Dual-Mode Execution (Vercel Serverless + Local / Persistent Node)

- **`server/src/app.js`** configures all Express middleware and routes and exports `app` without calling `listen()`.
- **`api/index.js`** (used by Vercel) ensures `connectDB()` has resolved before passing `(req, res)` to `app(req, res)`.
- **`server/src/server.js`** (used for `npm run dev` locally or traditional Node hosts like Render/Railway) connects to MongoDB and calls `app.listen(PORT)`.

This keeps local development fast (`vite` proxy `/api` → `localhost:5000`) while guaranteeing zero-config deployment on Vercel.

---

## 7. Security & Performance Controls

- **Security:** `helmet` HTTP headers, strict `cors` configuration, `bcrypt` salt rounds (`10`), JWT signature verification, per-user resource ownership enforcement, and sanitized error responses in production.
- **Performance:** Same-origin `/api/*` routing (no CORS preflight), cached Mongoose connection pool, indexed MongoDB queries, and Vite code-splitting/minification for `client/dist`.
