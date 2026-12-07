#!/usr/bin/env bash
# Deploy a new version: back up, rebuild, restart, check health.  Run on the server:  bash deploy/update.sh
set -euo pipefail
cd "$(dirname "$0")"
bash backup.sh
if [ -d ../.git ]; then git -C .. pull --ff-only; fi
docker compose up -d --build
sleep 5
docker compose exec -T app wget -qO- http://127.0.0.1:3000/api/health && echo && echo "Update OK"
