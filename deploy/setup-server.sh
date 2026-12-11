#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu 22.04/24.04 server (run as root):
#   curl -fsSL ... | bash   — or copy this file to the server and run:  sudo bash setup-server.sh
# Installs Docker, opens only SSH/HTTP/HTTPS, turns on automatic security updates and daily backups.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "Run as root (sudo bash setup-server.sh)"; exit 1; fi

echo "==> Updating the system"
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl git ufw unattended-upgrades sqlite3

echo "==> Installing Docker"
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

echo "==> Firewall: SSH, HTTP, HTTPS only"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "==> Automatic security updates"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> Daily database backup at 02:30"
APP_DIR="${APP_DIR:-/opt/akouete}"
mkdir -p /var/backups/akouete
cat > /etc/cron.d/akouete-backup <<CRON
30 2 * * * root bash ${APP_DIR}/deploy/backup.sh >> /var/log/akouete-backup.log 2>&1
CRON

echo
echo "Done. Next:"
echo "  1. Put the project in ${APP_DIR}   (git clone, or unzip the deploy pack there)"
echo "  2. cp ${APP_DIR}/deploy/env.production.example ${APP_DIR}/deploy/.env  and fill it in"
echo "  3. cd ${APP_DIR}/deploy && docker compose up -d --build"
