# ATF TaskFlow

A secure, responsive, full-stack to-do list web application built for the
**Africa Technology Forum Warm Up Exercise**: user accounts, personal task
lists, and tasks stored in PostgreSQL.

| | |
|---|---|
| **Live app** | https://atf-taskflow-0zra.onrender.com |
| **API docs** | https://atf-taskflow-0zra.onrender.com/api/docs/ |
| **Repository** | https://github.com/YENG-SEBASTIAN/atf-todo-list |

> Hosted on Render's free plan: if nobody has used the app for 15 minutes, the first page load
> takes about a minute while it wakes up.

## Test account


Sign in at https://atf-taskflow-0zra.onrender.com/login with:

| Email | Password |
|---|---|
| `judge@example.com` | `TaskFlow-Demo-2026!` |

The username `atf_judge` also works in the sign-in field. The account already has two lists with a
mix of completed and open tasks:

- **ATF Warm Up Exercise**: 5 tasks (3 done, 2 open)
- **Personal**: 3 tasks (1 done, 2 open)

This is a shared demo account, so other reviewers may have changed its data. You can also create
your own account from the sign-up page.

## What was built

- **Accounts**: sign up, sign in with username or email, sign out. Passwords are hashed by Django
  and sessions use secure, HTTP-only cookies with CSRF protection.
- **Lists**: create, rename and delete lists (deleting asks for confirmation). Each list shows its
  total and open task counts.
- **Tasks**: add, edit, complete, reopen and delete tasks. Open tasks are listed before completed
  ones, and nothing is shown as saved until the server confirms it.
- **Dashboard**: progress overview with total, open and completed tasks across all lists.
- **Profile**: account details and task statistics for the signed-in user.
- **Privacy**: every list and task belongs to one user. The API enforces this on every request;
  another user's list or task returns `404`.
- **Landing page**, responsive layout for mobile and desktop, and interactive API docs (Swagger).
- **Tests**: 71 backend tests (Django) and 43 frontend tests (Vitest, React Testing Library).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Axios, Lucide React |
| Backend | Python 3.12, Django 5.2 LTS, Django REST Framework, Gunicorn |
| Database | PostgreSQL 16 |
| Infrastructure | Docker, Docker Compose, Nginx |
| Hosting | Render: two Docker web services (frontend and API) and Render PostgreSQL |
| Testing | Django test framework, Vitest, React Testing Library |

## Run locally with Docker

Prerequisites: Docker Desktop (or Docker Engine) with Compose v2, and Git.

```bash
git clone https://github.com/YENG-SEBASTIAN/atf-todo-list.git
cd atf-todo-list
cp .env.example .env          # adjust values if needed; never commit .env
docker compose up --build
```

Migrations run automatically when the backend container starts.

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000/api/ |
| Health check | http://localhost:8000/api/health/ |
| Django admin | http://localhost:8000/admin/ |

The frontend's Nginx proxies `/api/*` to the backend, so the browser talks to a single origin.

### Useful commands

```bash
docker compose ps                                        # container status
docker compose logs -f backend                           # follow backend logs
docker compose exec backend python manage.py createsuperuser
docker compose exec backend python manage.py test        # backend tests
docker compose down                                      # stop
docker compose down -v                                   # stop AND delete the local database volume
```

### Frontend development server (optional)

With the Docker stack running (for the API and database):

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173, proxies /api to localhost:8000
npm test         # Vitest
```

## API

All endpoints are under `/api/`, use JSON, and authenticate with a Django session cookie.
State-changing requests need the `X-CSRFToken` header (value of the `csrftoken` cookie from `GET /api/auth/csrf/`).
Requests without a session get `401`; another user's list or task returns `404`.

| Method | Endpoint | Body | Success |
|---|---|---|---|
| GET | `/api/auth/csrf/` | | `204`, sets `csrftoken` |
| POST | `/api/auth/register/` | `username`, `email`, `password`, `password_confirm` | `201` user (signed in) |
| POST | `/api/auth/login/` | `identifier` (username or email), `password` | `200` user |
| POST | `/api/auth/logout/` | | `204` |
| GET | `/api/auth/me/` | | `200` user |
| GET | `/api/auth/profile/` | | `200` user, `last_login` and `stats` (lists, total, completed, open) |
| GET | `/api/lists/` | | `200` lists with `total_tasks`, `open_tasks` |
| POST | `/api/lists/` | `name` | `201` list |
| GET / PATCH / DELETE | `/api/lists/{id}/` | `name` (PATCH) | `200` / `200` / `204` |
| GET | `/api/lists/{id}/items/` | | `200` tasks (open first) |
| POST | `/api/lists/{id}/items/` | `text` | `201` task |
| GET / PATCH / DELETE | `/api/items/{id}/` | `text` and/or `is_completed` (PATCH) | `200` / `200` / `204` |
| GET | `/api/health/` | | `200` `{"status": "ok"}` |

Validation errors return `400` as `{"field": ["message"]}` or `{"non_field_errors": ["message"]}`.

Interactive docs (drf-yasg): Swagger UI at [`/api/docs/`](http://localhost:8080/api/docs/) and ReDoc at
[`/api/redoc/`](http://localhost:8080/api/redoc/). To try protected endpoints there, run
`GET /auth/csrf/` first, then `POST /auth/login/`.

## Environment variables

See [.env.example](.env.example) (Docker Compose), [backend/.env.example](backend/.env.example)
and [frontend/.env.example](frontend/.env.example). `VITE_*` values are bundled into the
browser, so never put secrets in them.

## Deployment

The app deploys to Render from the [`render.yaml`](render.yaml) Blueprint:

| Resource           | Type                    | Notes                                         |
| ------------------ | ----------------------- | --------------------------------------------- |
| `atf-taskflow-db`  | PostgreSQL 16 (free)    | `DATABASE_URL` is injected into the API       |
| `atf-taskflow-api` | Docker web service      | Django + Gunicorn, migrations run on start    |
| `atf-taskflow`     | Docker web service      | Nginx serving the SPA, proxying `/api` to API |

The browser only talks to `https://atf-taskflow-0zra.onrender.com`. Nginx forwards `/api/*` to the
API's public URL, so session and CSRF cookies stay first-party.

### Steps

1. Push the branch that contains `render.yaml` to GitHub.
2. In Render, choose **New → Blueprint**, connect the repository and select that branch.
3. Review the resources and click **Apply**. `SECRET_KEY` is generated by Render; nothing secret
   lives in the repository.
4. When both services are live, open `https://atf-taskflow-0zra.onrender.com/api/health/` and confirm
   it returns `{"status": "ok"}`.

If Render assigns different URLs (because a name is taken), update `FRONTEND_URL` on
`atf-taskflow-api` and `BACKEND_UPSTREAM` on `atf-taskflow` to the real URLs, both in the
dashboard and in `render.yaml`.

### Free tier limits

- Web services sleep after 15 minutes without traffic; the first request takes about a minute.
- The free database expires 30 days after creation (then a 14-day grace period). Upgrade it or
  recreate it before then.

## Known issues

- **Cold starts**: Render's free plan puts both services to sleep after 15 minutes without traffic,
  so the first visit after that takes about a minute. While the app is open in a visible tab, it
  pings `/api/health/` every 45 seconds to keep the API awake.
- **Free database lifetime**: Render deletes free PostgreSQL databases 30 days after creation,
  following a 14-day grace period. The database must be upgraded or recreated to keep the data.
- **Shared test account**: anyone with the credentials above can change the demo data.
- **Not included**: password reset, email verification and editing profile details.
