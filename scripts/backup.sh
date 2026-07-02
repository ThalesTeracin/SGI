#!/bin/bash
set -e

# SGI Backup Script
# Usage: ./scripts/backup.sh [retention-days]
#
# Can be scheduled via cron:
#   0 2 * * * /path/to/sgi/scripts/backup.sh 7

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="${PROJECT_DIR}/backups"
RETENTION_DAYS="${1:-7}"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p "${BACKUP_DIR}/db"
mkdir -p "${BACKUP_DIR}/uploads"

echo "[$(date)] Starting SGI backup..."

# Load environment variables
if [ -f "${PROJECT_DIR}/.env" ]; then
  set -a
  # shellcheck source=/dev/null
  source "${PROJECT_DIR}/.env"
  set +a
fi

POSTGRES_USER="${POSTGRES_USER:-sgi}"
POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-change-me-strong-password}"
POSTGRES_DB="${POSTGRES_DB:-sgi}"

# Backup PostgreSQL
echo "[$(date)] Backing up PostgreSQL database..."
docker exec sgi-db pg_dump \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  --no-owner \
  --no-acl \
  > "${BACKUP_DIR}/db/sgi_db_${DATE}.sql"

gzip "${BACKUP_DIR}/db/sgi_db_${DATE}.sql"

# Backup uploads
echo "[$(date)] Backing up uploads..."
docker cp "sgi-server:/app/uploads" "${BACKUP_DIR}/uploads/uploads_${DATE}"
tar -czf "${BACKUP_DIR}/uploads/uploads_${DATE}.tar.gz" -C "${BACKUP_DIR}/uploads" "uploads_${DATE}"
rm -rf "${BACKUP_DIR}/uploads/uploads_${DATE}"

# Cleanup old backups
echo "[$(date)] Cleaning up backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}/db" -name 'sgi_db_*.sql.gz' -type f -mtime +"${RETENTION_DAYS}" -delete
find "${BACKUP_DIR}/uploads" -name 'uploads_*.tar.gz' -type f -mtime +"${RETENTION_DAYS}" -delete

echo "[$(date)] Backup completed successfully."
echo "  Database: ${BACKUP_DIR}/db/sgi_db_${DATE}.sql.gz"
echo "  Uploads:  ${BACKUP_DIR}/uploads/uploads_${DATE}.tar.gz"
