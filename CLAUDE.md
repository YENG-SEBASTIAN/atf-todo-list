# CLAUDE.md — ATF TaskFlow

To-do list web app for the Africa Technology Forum warm-up exercise.
React + Vite + TypeScript frontend, Django REST Framework backend, PostgreSQL,
Docker Compose locally, Render in production. See `README.md` and `TODO.md`.

## Hard rules
- **Single settings file**: `backend/config/settings.py` (module `config.settings`). Never create `config/settings/` or base/dev/prod splits — use env vars.
- **Every model inherits `apps.core.models.BaseModel`** (UUID `id`, `created_at`, `updated_at`). The user model is `apps.accounts.User` (`AUTH_USER_MODEL = "accounts.User"`).
- **Ownership is enforced on the backend**: scope every list/task queryset to `request.user` (tasks via `todo_list__user`). Never trust IDs from the client; another user's object must 404. Frontend filtering is not authorization.
- DRF defaults are `SessionAuthentication` + `IsAuthenticated`; never loosen them to make something work.
- PostgreSQL only — no SQLite, no localStorage as a data store.
- Don't show a successful operation in the UI until the server confirms it.
- Never commit `.env` or secrets. `VITE_*` variables are public.
- No new frameworks or unnecessary dependencies.

## Architecture decisions
- **Same-origin API**: the browser always calls `/api/*` on the frontend origin. Nginx (`frontend/nginx.conf`, `BACKEND_UPSTREAM`) proxies to Django in Docker and on Render; the Vite dev server proxies in `npm run dev`. This keeps session/CSRF cookies first-party with `SameSite=Lax` (onrender.com subdomains are separate sites, so direct cross-domain cookies would be third-party and blocked by some browsers).
- CSRF: Django `csrftoken` cookie → Axios sends `X-CSRFToken` (`frontend/src/services/api.ts`). Frontend origins must be in `CSRF_TRUSTED_ORIGINS`.
- Backend container runs `migrate` on start (`backend/entrypoint.sh`, disable with `RUN_MIGRATIONS=false`), then Gunicorn.
- Ordering: lists newest first; tasks outstanding first, then oldest first.

## Layout
- `backend/apps/{core,accounts,lists,tasks}` — `core` holds `BaseModel` and `/api/health/`.
- `frontend/src/{components/{common,layout,lists,tasks},pages/{auth,dashboard},contexts,hooks,services,types,routes,styles}`.
- **Styling is Tailwind CSS v4 only** (`@tailwindcss/vite`). No CSS modules or per-component CSS files. The single stylesheet `frontend/src/index.css` holds the `@theme` (brand palette, fonts, animations) and base layer. Tailwind's default colour palette is disabled, so only project colours exist: `navy`, `teal`, `teal-strong`, `teal-light`, `amber`, `amber-strong`, `canvas`, `surface`, `ink`, `muted`, `line`, `success`, `danger`, `warning` (+ `-light`/`-text` variants). Font: Inter.
- Use `cn()` (`utils/cn.ts`) to join classes. Never build class names dynamically (`bg-${x}`): use literal maps like `utils/accent.ts`.
- Navy text on teal buttons (white on teal fails contrast). Use `teal-strong` / `amber-strong` for coloured text on light backgrounds.
- UI updates only after the server confirms (no optimistic updates). List counts are re-derived from confirmed tasks (`syncListCounts`).
- Routes: `/` public landing page (CTAs adapt when signed in), `/login` + `/register` (signed-out only), `/dashboard` + `/lists/:listId` (protected). Unknown paths → `/`.
- `docs/` is gitignored (local notes only).

## Commands
```bash
docker compose up --build -d                       # db + backend :8000 + frontend :8080
docker compose exec backend python manage.py test  # backend tests (Postgres)
docker compose exec backend python manage.py makemigrations
cd frontend && npm test                            # Vitest (services mocked; see src/test/helpers.tsx)
cd frontend && npm run build && npm run lint       # typecheck + build, oxlint
```
Migrations created inside the container aren't on the host (code is copied, not mounted): run `makemigrations` from a local venv, or `docker compose run --rm -v ./backend:/app backend python manage.py makemigrations`.

## Workflow
Feature branches off the main branch → PR → review. Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`). Verify behaviour (tests + Docker) before calling anything done.
