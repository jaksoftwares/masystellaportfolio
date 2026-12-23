#!/bin/sh
# Runs database migrations, then hands over to the command (the Next.js server).
# Migrations are idempotent, so this is safe on every container start.
set -e

if [ -z "$DATABASE_URL" ]; then
  echo "DATABASE_URL is not set" >&2
  exit 1
fi

./node_modules/.bin/tsx scripts/migrate.ts
exec "$@"
