#!/bin/bash
set -e

# Only initialize if data directory is empty
if [ -z "$(ls -A "$PGDATA")" ]; then
  echo "Waiting for primary node ($PRIMARY_HOST) to become ready..."
  until pg_isready -h "$PRIMARY_HOST" -p 5432 -U postgres; do
    sleep 2
  done

  echo "Cloning data from $PRIMARY_HOST..."
  PGPASSWORD="$POSTGRES_PASSWORD" pg_basebackup \
    -h "$PRIMARY_HOST" \
    -p 5432 \
    -U postgres \
    -D "$PGDATA" \
    -Fp -Xs -P -R

  chmod 0700 "$PGDATA"
fi

# Start PostgreSQL in standby/replica mode
exec docker-entrypoint.sh postgres
