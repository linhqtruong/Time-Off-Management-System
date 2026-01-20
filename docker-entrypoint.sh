#!/bin/sh
set -e

echo "Starting database setup..."

# Run migrations
node scripts/migrate.js

# Run seeds (only if database is empty)
node scripts/seed.js

echo "Starting application..."
exec "$@"
