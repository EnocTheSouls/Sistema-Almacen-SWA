#!/bin/bash
# Restore script for SWA database
# Usage: ./scripts/restore.sh <backup_file.sql.gz>

set -e

if [ $# -eq 0 ]; then
  echo "Usage: $0 <backup_file.sql.gz>"
  echo "Available backups:"
  ls -lh ./backups/almacen_db_*.sql.gz 2>/dev/null || echo "No backups found"
  exit 1
fi

BACKUP_FILE=$1
DB_HOST=${DB_HOST:-db}
DB_NAME=${DB_NAME:-almacen_db}
DB_USER=${DB_USER:-root}
DB_PASSWORD=${DB_PASSWORD:-rootpass}

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE"
  exit 1
fi

echo "Restoring database $DB_NAME from $BACKUP_FILE..."
echo "WARNING: This will overwrite the current database!"
read -p "Are you sure? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Cancelled."
  exit 1
fi

# Decompress and restore
gunzip -c "$BACKUP_FILE" | mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME"

if [ $? -eq 0 ]; then
  echo "Restore completed successfully!"
else
  echo "Restore failed!"
  exit 1
fi