# HRMS — Human Resource Management System (Starter Template)

Welcome to the **HRMS** final-year MCA group project repository.  
This `main` branch contains the **starter project structure** for both the frontend and backend so all team members can build their assigned modules independently on feature branches without merge conflicts.

---

## 1. Project Introduction

The Human Resource Management System (HRMS) is a web application designed to streamline core HR operations across an organization:

- **Employee Management** (Aswanth)
- **Attendance Management** (Alisha)
- **Leave Management** (Aswin)
- **Payroll Management** (Navya)
- **Recruitment Management** (Shyam)
- **Performance Management** (Suhail C)
- **Database Integration** (Fathima)

This starter template provides:
- A placeholder login flow and a responsive SaaS dashboard shell
- Reusable UI components (cards, tables, modals, inputs, buttons, states)
- Starter pages for all modules with planned section placeholders
- A structured Node.js + Express REST API server with a health-check endpoint
- A PostgreSQL connection configuration placeholder ready for schema integration

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js + Vite + React Router |
| **Styling** | Tailwind CSS |
| **Icons** | Lucide React |
| **Backend** | Node.js + Express.js |
| **Database** | PostgreSQL (`pg` driver) |
| **API Style** | REST APIs (JSON) |

---

## 3. Folder Structure

```text
HRMS/
├── frontend/                  # React + Vite + Tailwind CSS client
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/        # Reusable UI elements (Button, Input, Table, Modal, etc.)
│   │   │   ├── dashboard/     # Dashboard KPI cards
│   │   │   └── layout/        # Sidebar and top Navbar
│   │   ├── hooks/             # Custom React hooks (placeholder auth hook)
│   │   ├── layouts/           # Shared DashboardLayout wrapper
│   │   ├── pages/             # Login, Dashboard, Settings, and 6 module starter pages
│   │   ├── routes/            # Central React Router configuration
│   │   ├── services/          # API client and REST service modules
│   │   └── utils/             # Shared formatting & className helpers
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── backend/                   # Node.js + Express REST API server
│   ├── src/
│   │   ├── config/            # Environment loader & PostgreSQL pool placeholder
│   │   ├── controllers/       # Request/response handlers
│   │   ├── middleware/        # 404 & centralized error-handling middleware
│   │   ├── routes/            # API route definitions and router index
│   │   ├── services/          # Business logic & data access layer
│   │   ├── utils/             # Response helpers and AppError
│   │   ├── app.js             # Express application configuration
│   │   └── server.js          # Server entry point
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── project-structure.md   # Detailed guide for module developers
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

Make sure you have the following installed on your machine:

- **Node.js** (v20 or newer recommended — tested on Node v24)
- **npm** (comes with Node.js)
- **PostgreSQL** (required later when integrating database schemas; the starter backend runs even before PostgreSQL is configured)
- **Git**

---

## 5. Installation Instructions

Clone the repository and install dependencies separately in both `frontend` and `backend`:

```bash
# 1. Clone the repository
git clone https://github.com/Saranya53430/HRMS.git
cd HRMS

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## 6. Environment Variable Setup

Never commit `.env` files or database passwords to Git (`.gitignore` already ignores `.env`).

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```bash
# Windows PowerShell
Copy-Item backend\.env.example backend\.env

# macOS / Linux
cp backend/.env.example backend/.env
```

Update `backend/.env` with your local values:

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=hrms_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

### Frontend (`frontend/.env`)

Optional for local development (Vite already proxies `/api` to `http://localhost:5000`), or copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=HRMS Portal
```

---

## 7. Running the Project Locally

Open **two terminals** — one for the backend and one for the frontend.

### Run the Backend

```bash
cd backend
npm run dev
```

The backend server starts on `http://localhost:5000`.

### Run the Frontend

```bash
cd frontend
npm run dev
```

The frontend dev server starts on `http://localhost:5173`.  
Open `http://localhost:5173` in your browser. On the Login page, click **Sign In** (any non-empty credentials enter the starter dashboard).

### Production Frontend Build Check

```bash
cd frontend
npm run build
```

---

## 8. Basic API Information

All backend API routes are prefixed with `/api`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root welcome message |
| `GET` | `/api/health` | Server health status, environment, uptime, and database status |
| `GET` | `/api/sample` | Sample REST endpoint demonstrating Controller -> Service flow |

Example `/api/health` response:

```json
{
  "success": true,
  "message": "HRMS API is running",
  "data": {
    "status": "ok",
    "environment": "development",
    "uptimeSeconds": 12,
    "timestamp": "2026-12-18T07:04:44.000Z",
    "database": {
      "configured": false,
      "connected": false,
      "status": "not_configured",
      "message": "Set DB_* variables in backend/.env when PostgreSQL is ready."
    }
  }
}
```

---

## 9. Git Branching Workflow

The `main` branch always holds stable, reviewed starter and integrated code. **Do not push directly to `main`.**

### Branch Assignments

| Branch Name | Module / Responsibility | Assigned Developer |
| :--- | :--- | :--- |
| `main` | Stable starter project & integrated code | Coordinator |
| `feature/employee-management` | Employee Management | Aswanth |
| `feature/attendance-management` | Attendance Management | Alisha |
| `feature/leave-management` | Leave Management | Aswin |
| `feature/payroll-management` | Payroll Management | Navya |
| `feature/recruitment-management` | Recruitment Management | Shyam |
| `feature/performance-management` | Performance Management | Suhail C |
| `feature/database-integration` | PostgreSQL Schema & Integration | Fathima |

### Step-by-Step Workflow for Each Student

1. **Pull the latest `main`:**
   ```bash
   git checkout main
   git pull origin main
   ```

2. **Create your own feature branch** (only once when starting):
   ```bash
   git checkout -b feature/your-assigned-module
   ```

3. **Work only on your assigned module:**
   - Frontend: edit only your page folder under `frontend/src/pages/<YourModule>/` and add your API service file under `frontend/src/services/`.
   - Backend: create your own route, controller, and service files, and register your route in `backend/src/routes/index.js`.
   - Reuse components from `frontend/src/components/common/` instead of duplicating UI code.

4. **Test your changes:**
   - Run the backend (`npm run dev`) and frontend (`npm run dev`).
   - Run `npm run build` in `frontend/` to ensure there are no build errors.
   - Verify your API endpoints and UI pages manually.

5. **Commit and push your branch:**
   ```bash
   git status
   git add .
   git commit -m "feat(<module>): describe your change clearly"
   git push -u origin feature/your-assigned-module
   ```

6. **Create a Pull Request to `main`:**
   - Open the GitHub repository (`https://github.com/Saranya53430/HRMS`).
   - Click **Compare & pull request** targeting `main`.
   - Describe what you built and how to test it.

7. **Resolve conflicts and integrate changes after review:**
   - If `main` has new updates while you worked, sync your branch:
     ```bash
     git checkout main
     git pull origin main
     git checkout feature/your-assigned-module
     git merge main
     ```
   - Fix any merge conflicts locally, re-test, commit, and push before the PR is merged.

---

## 10. Additional Documentation

See [docs/project-structure.md](docs/project-structure.md) for a deeper breakdown of reusable components, API conventions, and database integration guidelines.
