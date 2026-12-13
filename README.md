# ATF TaskFlow

A secure, responsive, full-stack to-do list web application built for the
**Africa Technology Forum Warm Up Exercise**: user accounts, personal task
lists, and tasks stored in PostgreSQL.

> Status: authentication, lists and tasks work end to end locally. Render deployment is next — see [TODO.md](TODO.md).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Axios, Lucide React |
| Backend | Python 3.12, Django 5.2 LTS, Django REST Framework, Gunicorn |
| Database | PostgreSQL 16 |
| Infrastructure | Docker, Docker Compose, Nginx, Render |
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
| GET | `/api/lists/` | | `200` lists with `total_tasks`, `open_tasks` |
| POST | `/api/lists/` | `name` | `201` list |
| GET / PATCH / DELETE | `/api/lists/{id}/` | `name` (PATCH) | `200` / `200` / `204` |
| GET | `/api/lists/{id}/items/` | | `200` tasks (open first) |
| POST | `/api/lists/{id}/items/` | `text` | `201` task |
| GET / PATCH / DELETE | `/api/items/{id}/` | `text` and/or `is_completed` (PATCH) | `200` / `200` / `204` |
| GET | `/api/health/` | | `200` `{"status": "ok"}` |

Validation errors return `400` as `{"field": ["message"]}` or `{"non_field_errors": ["message"]}`.

## Environment variables

See [.env.example](.env.example) (Docker Compose), [backend/.env.example](backend/.env.example)
and [frontend/.env.example](frontend/.env.example). `VITE_*` values are bundled into the
browser, so never put secrets in them.

## Deployment

Planned on Render: Docker web services for `frontend/` and `backend/`, plus Render PostgreSQL.
The frontend's Nginx proxies `/api` to the backend (`BACKEND_UPSTREAM`).
Full instructions will be added with the deployment.

## Known issues

- None yet.
