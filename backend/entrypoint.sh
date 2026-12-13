#!/bin/sh
set -e

# Apply migrations on start-up (Render's free tier has no pre-deploy hook).
# Set RUN_MIGRATIONS=false to skip, e.g. when running one-off commands.
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    python manage.py migrate --noinput
fi

exec "$@"
