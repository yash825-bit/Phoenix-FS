#!/bin/bash
set -e

echo "host replication postgres 0.0.0.0/0 trust" >> "$PGDATA/pg_hba.conf"
