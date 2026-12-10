# Listify — MERN Task Management Application

**Listify** is a full-stack task management web application built with the **MERN** stack (MongoDB, Express.js, React, Node.js). It features secure JWT authentication, full task CRUD operations, live search and status/tag filtering, toast notifications, light/dark mode, and a responsive UI designed from the Listify Figma system.

---

## Features

- **Authentication (JWT + bcrypt):**
  - User registration, login, and logout.
  - Password hashing with `bcrypt` and protected API routes using `Authorization: Bearer <token>`.
  - Automatic session restoration and `401` expiry handling.
- **Task Management (CRUD):**
  - Create, view, edit, toggle completion, and delete tasks (`title`, `description`, `status`).
  - Card color swatches, task tags (e.g. `Daily Routine`, `Study`), and repeat schedule options.
- **Search & Filtering:**
  - Live search across task titles and descriptions.
  - Filter by status (`All`, `To Do`, `In Progress`, `Done`) and sidebar tags.
- **UX & Polish:**
  - Toast notifications via `react-toastify`.
  - Light & Dark mode toggle.
  - Mobile-responsive layout with collapsible sidebar drawer.

---

## Tech Stack

- **Frontend:** React (Vite), React Router, Tailwind CSS, Axios, `react-toastify`, Lucide Icons
- **Backend:** Node.js, Express.js (`express.Router`), Mongoose, `bcrypt`, `jsonwebtoken`, `helmet`, `cors`
- **Database:** MongoDB / MongoDB Atlas
- **Deployment:** Vercel (Frontend on Edge CDN + Express `/api/*` Serverless Functions)

---

## Project Structure

```text
listify/
├── api/                 # Vercel serverless entrypoint
├── client/              # React (Vite) + Tailwind CSS frontend
├── server/              # Express + Mongoose backend
├── vercel.json          # Vercel routing configuration
├── PRD.md               # Product Requirements Document
├── ARCHITECTURE.md      # System Architecture Document
└── README.md
```

---

## Environment Variables

Create `server/.env` (see `server/.env.example` once scaffolded):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/listify?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

## Local Development

### 1. Install dependencies
```bash
# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### 2. Run in development
Open two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client && npm run dev
```

*(Vite proxies `/api` requests to `http://localhost:5000` in development.)*

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check & DB status |
| `POST` | `/api/auth/register` | Public | Register user & return JWT |
| `POST` | `/api/auth/login` | Public | Login user & return JWT |
| `GET` | `/api/auth/me` | JWT | Get authenticated user profile |
| `GET` | `/api/tasks` | JWT | List tasks (`?search=`, `?status=`, `?tag=`) |
| `POST` | `/api/tasks` | JWT | Create a new task |
| `GET` | `/api/tasks/:id` | JWT | Get a single task |
| `PATCH` | `/api/tasks/:id` | JWT | Update task fields or status |
| `DELETE` | `/api/tasks/:id` | JWT | Delete a task |

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the project in **Vercel**.
3. Add environment variables in Vercel Project Settings:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN` (`7d`)
4. Deploy — Vercel uses `vercel.json` to serve `client/dist` on `/*` and route `/api/*` to the Express serverless function (`api/index.js`).

---

## Documentation

- [Product Requirements Document (PRD.md)](./doc/PRD.md)
- [System Architecture (ARCHITECTURE.md)](./doc/ARCHITECTURE.md)
- [Design Specification (design.md)](./doc/design.md)
- [Step-by-Step Build Plan (PLAN.md)](./doc/PLAN.md)
