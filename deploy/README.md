# Deployment guide: Akouete & Partners website and back office

This pack puts the back office (CRM, invoices, outreach list) online at **app.akouetepartners.com** on one small server, about USD 5–10 a month. The public website stays on Wix at www.akouetepartners.com. HTTPS certificates are automatic.

| File | What it is |
|---|---|
| `CHECKLIST.md` | Everything to put in place before and after launch: business, technical and marketing |
| `setup-server.sh` | Prepares a fresh Ubuntu server: Docker, firewall, security updates, daily backups |
| `docker-compose.yml` | Runs the app and Caddy, which handles HTTPS |
| `Caddyfile` | Serves the back office at app.akouetepartners.com and sends other addresses to the website |
| `env.production.example` | Template for your secrets and settings. Copy it to `.env` |
| `backup.sh` | Database backup. Runs every night and keeps 30 days |
| `update.sh` | Installs a new version: backup, rebuild, restart, health check |

## 1. Get a server and point the domain at it

1. **Create a server:** a VPS running **Ubuntu 24.04** with 1–2 GB of RAM, for example Hetzner, DigitalOcean or Contabo. Add your SSH key when you create it.
2. **Point app.akouetepartners.com at it:** in Wix → Domains → akouetepartners.com → Manage DNS records, add one **A record**: host `app`, value = the server's IP address. Leave the `@` and `www` records and the Google email records (MX, TXT) as they are.

## 2. Prepare the server (once)

From your computer, upload the pack:

```bash
scp akouete-partners-deploy-pack.zip root@YOUR_SERVER_IP:/root/
```

Then on the server:

```bash
ssh root@YOUR_SERVER_IP
apt-get update && apt-get install -y unzip
unzip /root/akouete-partners-deploy-pack.zip -d /opt && mv /opt/akouete-partners /opt/akouete
sudo bash /opt/akouete/deploy/setup-server.sh
```

(Once the code is on GitHub, you can use `git clone` into `/opt/akouete` instead, and `update.sh` will pull new versions.)

## 3. Configure

```bash
cd /opt/akouete/deploy
cp env.production.example .env
openssl rand -hex 24          # copy the output into LEADS_API_KEY
nano .env                     # fill in ADMIN_PASSWORD, SMTP_PASS, HUBSPOT_TOKEN, LEADS_API_KEY
nano Caddyfile                # only if your domain is different
```

## 4. Start

```bash
docker compose up -d --build
docker compose logs -f app    # wait for "running at https://app.akouetepartners.com", then Ctrl+C
```

1. Open https://app.akouetepartners.com/admin/. The certificate can take a minute to arrive on the first visit.
2. Sign in at https://app.akouetepartners.com/admin/ with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
3. Change the password straight away under **My account**.
4. Open **Site settings → Connections**. Every line should say **Connected**.

## Everyday operations

| Task | Command (in `/opt/akouete/deploy`) |
|---|---|
| See logs | `docker compose logs -f app` |
| Restart | `docker compose restart app` |
| Install a new version | `bash update.sh` |
| Back up now | `bash backup.sh` (files go to `/var/backups/akouete`) |
| Add an admin from the command line | `docker compose exec app node src/cli/create-admin.js "Name" email@akouetepartners.com 'long-password' admin` |

### Restore a backup

```bash
cd /opt/akouete/deploy
gunzip -k /var/backups/akouete/akouete-2027-01-15_0230.db.gz
docker compose stop app
docker compose cp /var/backups/akouete/akouete-2027-01-15_0230.db app:/app/data/akouete.db
docker compose start app
```

Test a restore once before launch, so you know it works.

## Connecting social media leads

Your automation tool (Make, Zapier or n8n) sends each new lead to:

```
POST https://app.akouetepartners.com/api/leads
Authorization: Bearer <LEADS_API_KEY>
Content-Type: application/json

{ "full_name": "…", "email": "…", "phone": "…", "company": "…", "message": "…",
  "source": "facebook", "campaign": "Lead ad: WhatsApp assistant", "lead_id": "…" }
```

- **Field names:** other common names also work, such as `first_name`/`last_name`, `phone_number`, `company_name` and Meta's `field_data`.
- **Source:** `facebook`, `instagram`, `linkedin`, `tiktok`, `whatsapp`, `x` or `youtube`.
- **What happens to each lead:**
  - it appears under **Inquiries**, with its source and campaign;
  - the team gets an email alert;
  - the lead gets a thank-you email with your booking link;
  - the contact is created in HubSpot as a new lead;
  - if the person is already on your outreach list, their stage moves to *replied*.
- **Duplicates:** retries of the same `lead_id`, and the same person again within 7 days, are not stored twice.

**Test it from the server:**

```bash
curl -X POST https://app.akouetepartners.com/api/leads \
  -H "Authorization: Bearer $(grep LEADS_API_KEY .env | cut -d= -f2)" \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Test Lead","email":"test@example.com","source":"facebook","lead_id":"test-1"}'
```
