# Step-by-Step Build Plan & Checklist: Listify

This checklist breaks down the implementation of **Listify** into clear, verifiable phases.

---

## Phase 1: Workspace & Vercel Configuration
- [x] Create root `.gitignore` (exclude `node_modules`, `.env`, `dist`, logs).
- [x] Create `vercel.json` to route `/api/*` → `/api/index.js` and `/*` → `client/dist/index.html`.
- [x] Create `api/index.js` serverless entrypoint (connects cached DB and delegates to `server/src/app.js`).

---

## Phase 2: Backend (`server/`)
- [x] Initialize `server/package.json` (`express`, `mongoose`, `bcrypt`, `jsonwebtoken`, `cors`, `helmet`, `dotenv`, `nodemon`).
- [x] Create `server/.env.example` (`PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`).
- [x] Implement `server/src/config/db.js` with `global._mongooseCache` for serverless connection reuse.
- [x] Create Mongoose models:
  - [x] `server/src/models/User.js` (`name`, `email`, `password` with `bcrypt` pre-save hash & `comparePassword`).
  - [x] `server/src/models/Task.js` (`user`, `title`, `description`, `status`, `color`, `tag`, `repeat`, compound index).
- [x] Create middleware:
  - [x] `server/src/middleware/authMiddleware.js` (verify `Authorization: Bearer <token>`, attach `req.user`).
  - [x] `server/src/middleware/validate.js` (input & MongoDB `ObjectId` validation).
  - [x] `server/src/middleware/errorHandler.js` (centralized JSON error formatter & 404 handler).
- [x] Create controllers & routes:
  - [x] `server/src/controllers/authController.js` & `routes/authRoutes.js` (`register`, `login`, `me`).
  - [x] `server/src/controllers/taskController.js` & `routes/taskRoutes.js` (`getTasks` with search/status/tag, `createTask`, `getTaskById`, `updateTask`, `deleteTask` with ownership checks).
- [x] Wire `server/src/app.js` (`helmet`, `cors`, `express.json`, `/api/health`, routes, `errorHandler`) and `server/src/server.js` (`app.listen`).
- [x] **Verify Backend:** Test `/api/health`, register, login, `/api/auth/me`, and full Task CRUD + ownership guards.

---

## Phase 3: Frontend (`client/`)
- [x] Scaffold React + Vite app in `client/` and install `react-router-dom`, `axios`, `react-toastify`, `lucide-react`, and Tailwind CSS.
- [x] Configure `Poppins` Google Font and Light/Dark mode Tailwind CSS setup in `index.html` & `src/index.css`.
- [x] Set up API layer:
  - [x] `client/src/api/axios.js` (baseURL `/api`, request `Bearer` token injection, `401` auto-logout + toast).
  - [x] `client/src/api/authApi.js` & `client/src/api/taskApi.js`.
- [x] Set up contexts:
  - [x] `client/src/context/AuthContext.jsx` (`user`, `token`, `login`, `register`, `logout`, session restore).
  - [x] `client/src/context/ThemeContext.jsx` (Light/Dark toggle persisted in `localStorage`).
- [x] Build shared components (aligned with `doc/design.md` & Figma):
  - [x] `BrandLogo.jsx` & `AuthLayout.jsx`
  - [x] `ProtectedRoute.jsx` & `PublicRoute.jsx`
  - [x] `Sidebar.jsx` & `MiniCalendar.jsx` (Today count, tag lists, mobile drawer)
  - [x] `TopBar.jsx` (mobile menu, theme toggle, user menu + logout)
  - [x] `FilterBar.jsx` (search input + status filter pills)
  - [x] `TaskCard.jsx` (pastel card color, checkbox toggle, status badge, tag pill, edit/delete)
- [x] Build pages:
  - [x] `client/src/pages/Login.jsx`
  - [x] `client/src/pages/Register.jsx`
  - [x] `client/src/pages/Dashboard.jsx` (To Do List + floating `+` button)
  - [x] `client/src/pages/TaskForm.jsx` (New Task & Edit Task with color swatches, repeat, tag, floating `✓` button)
  - [x] `client/src/pages/NotFound.jsx` (404 page)
- [x] Configure `client/src/App.jsx` with React Router and `ToastContainer`.
- [x] **Verify Frontend:** Run `cd client && npm run build` with zero errors.

---

## Phase 4: End-to-End Verification & Deployment
- [x] Verify API + DB flow via automated integration test suite (Register → Login → `/me` → Create/Search/Filter/Edit/Delete Task → Ownership guards).
- [ ] Verify live browser flow locally once `server/.env` has your `MONGO_URI`.
- [ ] Confirm no `.env` files or secrets are tracked by Git.
- [ ] Push codebase to GitHub.
- [ ] Deploy to **Vercel** with `MONGO_URI`, `JWT_SECRET`, and `JWT_EXPIRES_IN` configured, then smoke-test the live URL.
