# TODO

## Phase 1 — Repository and project setup
- [x] Frontend: React + Vite + TypeScript, React Router, Axios, Lucide, Vitest + Testing Library
- [x] Backend: Django 5.2 LTS + DRF, single `config/settings.py`, env-driven configuration
- [x] PostgreSQL configured (`DATABASE_URL` or `POSTGRES_*`)
- [x] `BaseModel` (UUID id, created_at, updated_at); custom `User`, `TodoList`, `TodoItem` + initial migrations
- [x] `.gitignore`, `.dockerignore`s, `.env.example`s
- [x] Backend Dockerfile (Gunicorn, non-root, health check, migrate on start)
- [x] Frontend Dockerfile (multi-stage, non-root Nginx, SPA fallback, `/api` proxy)
- [x] Docker Compose (db, backend, frontend) — all containers build, start and report healthy
- [ ] Create the GitHub repo (public), rename default branch to `main`, protect it

## Phase 2 — Backend
- [x] Auth: `csrf`, `register` (logs in), `login` (username or email), `logout`, `me`; 401 for unauthenticated requests
- [x] CSRF enforced on login/register/logout and all authenticated writes; login/register rate limited (`AUTH_THROTTLE_RATE`)
- [x] Lists CRUD with annotated `total_tasks` / `open_tasks`; tasks CRUD; completion and reopening
- [x] Ownership enforced by queryset scoping (`owned_by`) + object permissions (`IsListOwner`, `IsTaskOwner`); other users' resources → 404
- [x] Validation: trimmed, non-blank names/text, length limits, duplicate username/email (case-insensitive), password strength + confirmation
- [x] JSON-only error responses, including unexpected 500s
- [x] 61 backend tests: auth, CSRF, throttling, CRUD, counts, cross-user isolation, invalid payloads

## Phase 3 — Frontend
- [x] Tailwind CSS v4 theme (brand palette only), Inter
- [x] Reusable components: Button, IconButton, TextField, FieldError, Alert, Modal, ConfirmDialog, Spinner, Skeleton, EmptyState, Toast, Badge, StatCard, ProgressBar/Ring, Avatar, Logo
- [x] Services (Axios + CSRF bootstrap + 401 handling), AuthContext, ListsContext, ToastContext, `useTasks`
- [x] Public landing page at `/` (hero, features, how it works, FAQ, CTA); dashboard moved to `/dashboard`
- [x] ProtectedRoute / PublicOnlyRoute; login and registration pages with validation
- [x] Dashboard: sidebar (lists + open counts, create, profile, logout), progress hero, stats, list cards
- [x] List page: create/rename/delete list (confirmation), add/edit/complete/reopen/delete tasks (confirmation)
- [x] Loading, empty, error (retry) and success (toast) states; responsive mobile drawer
- [x] Frontend tests (36): validation, routing protection, auth forms, dashboard, list/task interactions
- [x] Verified end to end against the Dockerised backend (browser test: register → lists → tasks → isolation → logout/login)

## Phase 4 — Integration and security
- [x] Session persistence across refresh; CSRF on all state-changing requests
- [x] Unauthenticated and cross-user API requests rejected (tests + live check)
- [x] Same account in a separate browser sees the same data
- [ ] Review secret management before deployment

## Phase 5 — UI quality
- [ ] Desktop and mobile review, keyboard navigation, contrast, console errors

## Phase 6 — Testing and QA
- [ ] Multi-user and refresh tests; Docker production build test

## Phase 7 — Render deployment
- [ ] Render PostgreSQL; backend Docker web service (`DATABASE_URL` internal URL, `SECRET_KEY`, `ALLOWED_HOSTS`, `FRONTEND_URL`, `CSRF_TRUSTED_ORIGINS`)
- [ ] Frontend Docker web service (`BACKEND_UPSTREAM=https://<backend>.onrender.com`)
- [ ] Verify HTTPS, auth, CRUD, isolation and persistence on the live URLs; plan for free-tier cold starts

## Phase 8 — Submission
- [ ] README complete (stack, Docker, env vars, Render, known issues)
- [ ] Test account with a list containing open and completed tasks
- [ ] Live URL + repository URL; optional ≤3 min demo video
