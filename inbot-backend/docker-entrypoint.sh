#!/bin/sh
set -e

if [ -z "${DATABASE_URL:-}" ]; then
  echo "Environment variable DATABASE_URL is required."
  exit 1
fi

DB_HOST=${DB_HOST:-postgres}
DB_PORT=${DB_PORT:-5432}
DB_USER=${DB_USER:-postgres}
DB_PASSWORD=${DB_PASSWORD:-postgres}

echo "Waiting for database at ${DB_HOST}:${DB_PORT}..."
until PGPASSWORD="$DB_PASSWORD" pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" >/dev/null 2>&1; do
  echo "Database not ready yet, retrying in 2s..."
  sleep 2
done

echo "Running Prisma migrations..."
npm run db:migrate:deploy

echo "Generating Prisma Client..."
npm run db:generate

echo "Starting Inbot backend..."
exec node dist/server.mjs
