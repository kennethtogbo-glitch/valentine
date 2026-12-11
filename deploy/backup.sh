#!/usr/bin/env bash
# Safe online backup of the database (works while the site is running). Keeps 30 days.
# Run by cron (see setup-server.sh) or by hand:  bash deploy/backup.sh
set -euo pipefail
cd "$(dirname "$0")"
DEST="${BACKUP_DIR:-/var/backups/akouete}"
mkdir -p "$DEST"
STAMP="$(date +%Y-%m-%d_%H%M)"

# VACUUM INTO writes a consistent copy even while the site is in use.
docker compose exec -T app rm -f /app/data/backup.db
docker compose exec -T app node --no-warnings -e "
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync('/app/data/akouete.db');
  db.exec(\"VACUUM INTO '/app/data/backup.db'\");
  db.close();
"
docker compose cp app:/app/data/backup.db "$DEST/akouete-$STAMP.db"
docker compose exec -T app rm -f /app/data/backup.db
gzip -f "$DEST/akouete-$STAMP.db"

find "$DEST" -name 'akouete-*.db.gz' -mtime +30 -delete
echo "$(date -Is) backup saved: $DEST/akouete-$STAMP.db.gz"
# Keep a copy off the server too, e.g. download weekly, or add:  rclone copy "$DEST" gdrive:akouete-backups
