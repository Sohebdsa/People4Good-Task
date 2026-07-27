# People4Good — Task Assignment & Tracking System

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Multer](https://img.shields.io/badge/Multer-FF6C37?style=for-the-badge&logo=files&logoColor=white)

A full-stack PERN application for multi-role task assignment and tracking with Role-Based Access Control (RBAC) and file attachment support.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Local Setup](#local-setup)
- [Test Accounts](#test-accounts)
- [Git Workflow](#git-workflow)

---

## Features

**Admin**
- Register and log in with the Admin role
- Create tasks with a title, description, category, deadline, and optional file attachment
- Assign tasks to any employee from a dropdown list
- View all tasks across the system with live status, remarks, and deliverable links

**Employee**
- Log in and view only personally assigned tasks
- Update task status (`Pending` → `In Progress` → `Completed`)
- Add mandatory progress remarks on every status update
- Upload a deliverable file alongside each update

**Shared**
- JWT authentication stored as an `httpOnly` cookie
- Role-based protected routes on both frontend and backend
- File uploads via `multipart/form-data` (PDF, images, Office documents)
- Download/view links for both admin briefs and employee deliverables

---

## Design Decisions & Extra Features — Rationale

The core brief asked for a task assignment system with two roles. Several features were added beyond the minimum to make the application production-realistic and to demonstrate engineering judgment. Each decision is explained below.

### 🔐 `httpOnly` Cookie — JWT Storage
> **Why not `localStorage`?**

Storing JWTs in `localStorage` exposes them to any injected JavaScript (XSS). An `httpOnly` cookie is inaccessible to client-side scripts entirely, eliminating that attack surface. `SameSite=Strict` adds CSRF protection. This is the industry-standard approach for session tokens in production applications.

### 🧂 Password Pepper (`PEPPER_SECRET`)
> **Why add a pepper on top of bcrypt?**

bcrypt already salts each hash, but if the database is leaked the attacker can run an offline dictionary attack against every hash. A server-side pepper (concatenated before hashing, stored only in the environment) means the hash is worthless without also having the secret — an additional layer that costs one environment variable.

### 📎 Dual File Attachments (`attachment_url` + `employee_attachment_url`)
> **Why two separate file columns instead of one?**

Two distinct upload slots model the real workflow: the Admin attaches a *brief / specification* when creating the task, and the Employee attaches a *deliverable* when closing it. Sharing one column would overwrite the original brief, destroying the audit trail. Separating them lets both parties download the correct artefact independently.

### 💬 Mandatory Remarks on Every Status Update
> **Why enforce remarks instead of making them optional?**

Without enforced remarks, status changes are silent — a manager cannot tell *why* a task moved from `In Progress` to `Completed` or who unblocked it. Mandatory remarks create a lightweight progress log inside each task record, which is useful for reviews and accountability without building a separate comments system.

### ✅ `express-validator` — Input Validation
> **Why add a validation layer when the DB enforces types anyway?**

Database constraints catch type errors but produce generic, unhelpful messages. `express-validator` lets the API return field-level error messages (e.g., *"email must be a valid email address"*) before the query even runs, which is faster, safer, and gives the frontend actionable feedback to display to the user.

### 📋 `category` and `deadline` on Tasks
> **Why include optional metadata fields?**

A flat, uncategorised task list becomes unmanageable quickly. `category` allows filtering/grouping without a separate taxonomy table. `deadline` enables future features (overdue highlighting, sorting by urgency) and is a field every real task system expects — omitting it would make the schema feel toy-like.

### 📝 Request Logging (`loggers.js`)
> **Why add a logger in a take-home project?**

Every HTTP request and response status is written to the console in a structured format. This makes debugging during development dramatically faster — you can see at a glance which endpoints are being hit, in what order, and whether they succeed or fail, without needing a debugger attached..

### 🌱 Automatic Schema Migration & Seeding on Start
> **Why auto-run `schema.js` and `seed.js` on boot?**

A reviewer cloning the repository should be able to run `npm run dev` and have a fully working database with test accounts in one step. Requiring manual SQL execution before the app works is friction that hides the actual functionality. Auto-migration and seeding is a standard pattern in frameworks like Rails and Django for exactly this reason.

### 🌿 Feature Branch Workflow
> **Why structure commits across named branches?**

Using `feature/auth`, `feature/file-upload`, and `feature/ui` branches mirrors how real teams isolate concerns during development, makes the PR history readable, and demonstrates familiarity with Git workflow conventions beyond committing everything to `main`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Database | PostgreSQL |
| Backend | Node.js, Express 5 |
| Auth | JSON Web Tokens, bcryptjs |
| File Uploads | Multer |
| Validation | express-validator |
| Frontend | React 19, Vite |
| HTTP Client | Axios |
| Routing | React Router DOM v7 |
| Notifications | React Hot Toast |

---

## Project Structure

```
People4Good/
├── client/                     # React frontend (Vite)
│   └── src/
│       ├── api/
│       │   └── axios.js        # Axios instance with base URL & credentials
│       ├── components/
│       │   ├── Navbar.jsx      # Top navigation bar
│       │   └── ProtectedRoutes.jsx
│       ├── context/
│       │   └── AuthContext.jsx # Global auth state (login, register, logout)
│       ├── pages/
│       │   ├── auth/
│       │   │   ├── Login.jsx
│       │   │   └── Register.jsx
│       │   ├── admin/
│       │   │   └── AdminDashboard.jsx
│       │   ├── employee/
│       │   │   └── EmployeeDashboard.jsx
│       │   └── PageNotFound.jsx
│       └── routes/
│           └── AppRoutes.jsx
│
└── server/                     # Express backend
    ├── server.js               # Entry point
    ├── uploads/                # Uploaded files (git-ignored)
    └── src/
        ├── app.js              # Express app setup
        ├── configs/
        │   └── database.js     # pg Pool connection
        ├── controllers/
        │   ├── auth_controller.js
        │   ├── task_controller.js
        │   └── users_controllers.js
        ├── database/
        │   ├── schema.js       # Table creation & migration
        │   └── seed.js         # Default Admin & Employee accounts
        ├── middleware/
        │   ├── auth_middleware.js    # JWT cookie verification
        │   ├── role_middleware.js    # Role-based authorization
        │   ├── upload_middleware.js  # Multer configuration
        │   ├── validate_middleware.js
        │   └── loggers.js
        ├── routes/
        │   ├── auth_routes.js
        │   ├── tasks_routes.js
        │   └── users_routes.js
        └── utils/
            └── jwt.js
```

---

## Database Schema

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL PK | Auto-increment |
| `name` | VARCHAR(100) | Required |
| `email` | VARCHAR(150) | Unique |
| `password_hash` | TEXT | bcrypt + pepper |
| `role` | ENUM | `Admin` \| `Employee` |
| `created_at` | TIMESTAMP | Auto |

### `tasks`

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL PK | Auto-increment |
| `title` | VARCHAR(200) | Required |
| `description` | TEXT | |
| `assigned_to` | INTEGER FK | → `users.id` |
| `created_by` | INTEGER FK | → `users.id` |
| `status` | ENUM | `Pending` \| `In Progress` \| `Completed` |
| `attachment_url` | VARCHAR(255) | Admin brief file path |
| `employee_attachment_url` | VARCHAR(255) | Employee deliverable path |
| `remarks` | TEXT | Employee progress notes |
| `deadline` | DATE | Optional |
| `category` | VARCHAR(100) | Optional |
| `created_at` | TIMESTAMP | Auto |
| `updated_at` | TIMESTAMP | Auto |

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| POST | `/register` | Public | `{ name, email, password, role }` | Create account & set JWT cookie |
| POST | `/login` | Public | `{ email, password }` | Authenticate & set JWT cookie |
| POST | `/logout` | Public | — | Clear JWT cookie |
| GET | `/me` | Authenticated | — | Return current user |

### Users — `/api/users`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/employees` | Admin only | List all employees for task assignment |

### Tasks — `/api/tasks`

| Method | Endpoint | Access | Body / Form | Description |
|---|---|---|---|---|
| POST | `/` | Admin only | `multipart/form-data` — `title`, `description`, `assigned_to`, `deadline`, `category`, `attachment` (file) | Create and assign a task |
| GET | `/` | Authenticated | — | Admin: all tasks. Employee: own tasks only |
| PATCH | `/:id/status` | Employee only | `multipart/form-data` — `status`, `remarks` (required), `attachment` (file) | Update task status and submit deliverable |

> All authenticated endpoints require the JWT to be present in the `token` httpOnly cookie.

---

## Environment Variables

### Server — `server/.env`

```env
PORT=8080
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
PEPPER_SECRET=your_pepper_secret
NODE_ENV=development

PGUSER=postgres
PGHOST=localhost
PGDATABASE=people4good
PGPASSWORD=your_db_password
PGPORT=5432
```

### Client — `client/.env`

```env
VITE_API_URL=http://localhost:8080/api
```

Copy these from the provided `.env.example` files in each directory and fill in your own values.

---

## Local Setup

### Prerequisites

- Node.js v18+
- PostgreSQL 14+

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd People4Good
```

### 2. Set up the database

```sql
CREATE DATABASE people4good;
```

### 3. Configure environment variables

```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your DB credentials and secrets

# Client
cp client/.env.example client/.env
# Edit client/.env if your server runs on a different port
```

### 4. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd client && npm install
```

### 5. Start the development servers

```bash
# Terminal 1 — Backend (auto-creates tables and seeds test accounts)
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

The server starts on **http://localhost:8080** and the client on **http://localhost:5173**.

> On first start the server automatically runs the schema migration and seeds the two test accounts below.

---

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@test.com` | `admin123` |
| Employee | `employee@test.com` | `employee123` |

---

## Git Workflow

This project follows a multi-branch feature workflow.

| Branch | Purpose |
|---|---|
| `main` | Stable, production-ready code |
| `feature/auth` | JWT auth, register/login, RBAC middleware |
| `feature/file-upload` | Multer setup, static serving, attachment handling |
| `feature/ui` | React pages, routing, dashboards |

### Commit convention

```
feat: add task creation with file upload
fix: align multer destination with static file serving
chore: add .env.example and update .gitignore
```

### `.gitignore` covers

```
node_modules/
uploads/
.env
dist/
```
