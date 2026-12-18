# HRMS Project Structure & Developer Guide

This document explains how the starter codebase is organized and how each team member should extend it cleanly.

---

## 1. Architecture Overview

The repository uses a clean two-folder monorepo layout:

- **`frontend/`**: React + Vite Single Page Application styled with Tailwind CSS.
- **`backend/`**: Node.js + Express REST API server connected to PostgreSQL via `pg`.

All communication between the frontend and backend happens over JSON REST endpoints under `/api/*`.

---

## 2. Frontend Guide (`frontend/src/`)

### Reusable Components (`components/common/`)

Before writing new UI widgets, check `frontend/src/components/common/`:

- `Button` — Primary, secondary, ghost, and danger button variants.
- `Input` — Labeled form input with icon, hint, and validation error support.
- `Card` — Standard white container with header title, subtitle, and action slot.
- `Badge` — Status pill (`neutral`, `indigo`, `emerald`, `amber`, `rose`, `sky`).
- `PageHeader` — Consistent page title, description, breadcrumbs, and top-right actions.
- `Table` — Responsive data table with custom cell renderers and automatic empty state.
- `Modal` — Accessible dialog box with Escape-to-close and footer actions.
- `LoadingState` — Spinner indicator for asynchronous API fetches.
- `EmptyState` — Dashed placeholder box for empty tables or unconfigured views.
- `ErrorMessage` — Alert box with optional retry button.
- `ModuleStarterPage` — Shared layout used by all six starter module pages.

Import them cleanly from one barrel file:

```jsx
import { PageHeader, Card, Table, Button, Modal } from '../../components/common';
```

### API Integration (`services/`)

- `apiClient.js` wraps `fetch` with `VITE_API_BASE_URL` and standardized JSON error parsing.
- Create one service file per module (for example, `frontend/src/services/employeeService.js`) and use `apiRequest(...)` rather than calling `fetch` directly inside React components.

### Mock Data Separation

Notice `frontend/src/pages/Dashboard/dashboardMockData.js`. Keep any temporary placeholder data strictly separated from API service files so replacing mock data with live API calls is straightforward.

---

## 3. Backend Guide (`backend/src/`)

Each module should follow the layered Express pattern:

1. **Route (`src/routes/<module>Routes.js`)**: Maps HTTP verbs and URLs to controller functions.
2. **Controller (`src/controllers/<module>Controller.js`)**: Validates request params/body, calls the service layer, and formats responses via `sendSuccess(...)` or forwards errors with `next(error)`.
3. **Service (`src/services/<module>Service.js`)**: Contains business logic and PostgreSQL queries using `query(...)` from `src/config/db.js`.

Register new module routers inside `backend/src/routes/index.js`:

```js
// Example:
// import employeeRoutes from './employeeRoutes.js';
// router.use('/employees', employeeRoutes);
```

### Error Handling

- Throw or pass `new AppError('Meaningful message', 400)` to `next(err)`.
- `src/middleware/errorHandler.js` catches all errors and returns consistent JSON `{ success: false, message }`.

---

## 4. Database Integration Guide (Fathima)

- Connection settings live in `backend/src/config/db.js` and read credentials from `backend/.env`.
- No tables, foreign keys, or seed records exist in the starter template.
- Coordinate table names, primary/foreign keys, and constraints with all six module owners on `feature/database-integration` before writing migration SQL scripts (for example under `backend/src/db/migrations/`).
