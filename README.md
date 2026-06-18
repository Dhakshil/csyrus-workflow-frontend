# Csyrus Workflow — Frontend

A React SPA for the Workflow Approval Management System. Users sign in with Google, requesters create/manage approval requests, reviewers approve or reject them with comments.

> Built for the Csyrus Technologies Engineering Internship Technical Assessment.

---

## Tech Stack

| Layer      | Technology                     |
| ---------- | ------------------------------ |
| Build tool | Vite 5                         |
| Framework  | React 18                       |
| Routing    | React Router 6                 |
| HTTP       | Axios (with interceptors)      |
| Testing    | Vitest + React Testing Library |

---

## Project Structure

```
src/
├── api/          # Axios client + service modules (authApi, requestsApi, etc.)
├── components/   # Reusable UI components (Layout)
├── pages/        # Page components (Login, Dashboard, RequestForm, etc.)
├── routes/       # Route guards (ProtectedRoute)
├── context/      # React Context providers (AuthContext)
├── hooks/        # Custom hooks (reserved)
├── services/     # Business services (reserved)
└── utils/        # Utility functions (reserved)
```

This structure matches the assessment spec exactly. API calls live in `src/api/` — components never call axios directly.

---

## Setup

### Prerequisites

- Node.js 18+ (LTS recommended)
- The backend running on http://localhost:8000 (see backend README)

### 1. Install dependencies

```bash
git clone https://github.com/YOUR_USERNAME/csyrus-workflow-frontend.git
cd csyrus-workflow-frontend
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Required variables:

| Variable                | Description                               |
| ----------------------- | ----------------------------------------- |
| `VITE_API_URL`          | Backend URL, e.g. `http://localhost:8000` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID (for display)      |

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:5173

---

## Running tests

```bash
npm test
```

Tests use Vitest + React Testing Library. Covered:

- Login component renders role buttons
- AuthContext login/logout flow
- RequestForm submission
- ProtectedRoute redirect when unauthenticated

---

## Pages

| Route                | Page                   | Access                   |
| -------------------- | ---------------------- | ------------------------ |
| `/login`             | Login                  | Public                   |
| `/auth/callback`     | OAuth callback handler | Public                   |
| `/dashboard`         | Requester Dashboard    | Requester only           |
| `/reviewer`          | Reviewer Dashboard     | Reviewer only            |
| `/requests/new`      | Create request form    | Requester only           |
| `/requests/:id`      | Request detail         | Creator or reviewer      |
| `/requests/:id/edit` | Edit request form      | Creator only, if PENDING |

---

## Architecture

- **Axios interceptor** auto-attaches JWT to every request and redirects to `/login` on 401
- **AuthContext** holds the current user, login, and logout functions
- **ProtectedRoute** enforces auth + role at the routing level (not scattered through components)
- **API service layer** abstracts all backend calls — components never import axios directly

See `docs/architecture.png` for the full system diagram.

---

## License

MIT
