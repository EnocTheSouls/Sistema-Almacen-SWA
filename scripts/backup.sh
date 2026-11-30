#!/bin/bash
# Manual backup script for SWA database
# Usage: ./scripts/backup.sh [output_file]

set -e

DB_HOST=${DB_HOST:-db}
DB_NAME=${DB_NAME:-almacen_db}
DB_USER=${DB_USER:-root}
DB_PASSWORD=${DB_PASSWORD:-rootpass}
OUTPUT_DIR=${OUTPUT_DIR:-./backups}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
OUTPUT_FILE=${1:-"$OUTPUT_DIR/almacen_db_$TIMESTAMP.sql.gz"}

mkdir -p "$OUTPUT_DIR"

echo "Creating backup of $DB_NAME..."
echo "Output: $OUTPUT_FILE"

mysqldump -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASSWORD" \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  "$DB_NAME" | gzip > "$OUTPUT_FILE"

if [ $? -eq 0 ]; then
  echo "Backup completed successfully: $OUTPUT_FILE"
  ls -lh "$OUTPUT_FILE"
else
  echo "Backup failed!"
  rm -f "$OUTPUT_FILE"
  exit 1
fi