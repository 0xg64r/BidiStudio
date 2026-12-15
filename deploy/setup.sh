#!/usr/bin/env bash
set -euo pipefail
SITE=${1:?"Usage : setup.sh votre-domaine.tn  (ou l'adresse IP)"}
cd /opt/bidi

echo "→ Installation de Node.js 22, Caddy (HTTPS) et SQLite…"
sudo apt-get update -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs caddy sqlite3 fail2ban ufw

echo "→ Pare-feu et protection SSH…"
sudo ufw default deny incoming && sudo ufw default allow outgoing
sudo ufw allow 22/tcp && sudo ufw limit 22/tcp && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw allow 443/udp
sudo ufw --force enable
printf "[DEFAULT]\nbantime = 1h\nfindtime = 10m\nmaxretry = 5\nbackend = systemd\n\n[sshd]\nenabled = true\n" | sudo tee /etc/fail2ban/jail.local >/dev/null
sudo systemctl enable --now fail2ban && sudo systemctl restart fail2ban

echo "→ Mémoire d'échange (utile sur les petits serveurs)…"
if ! swapon --show | grep -q /swapfile; then
  sudo fallocate -l 1G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

echo "→ Dépendances…"
npm ci --omit=dev --no-audit --no-fund
mkdir -p data/backups

if [[ $SITE =~ ^[0-9.]+$ ]]; then BASE="http://$SITE"; CADDY_SITE=":80"; else BASE="https://$SITE"; CADDY_SITE="$SITE"; fi
if [ ! -f .env ]; then
  umask 077
  cat > .env <<ENV
PORT=8080
HOST=127.0.0.1
BASE_URL=$BASE
NODE_ENV=production
DELIVERY_FEE=7
FREE_SHIPPING_FROM=
KONNECT_API_KEY=
KONNECT_WALLET_ID=
KONNECT_ENV=sandbox
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=Bidi Studio <no-reply@bidistudio.shop>
ENV
  echo "→ Fichier .env créé (nano /opt/bidi/.env pour Konnect plus tard)."
  echo "→ Administrateur : créez votre compte sur le site, puis : cd /opt/bidi && npm run admin -- add votre@email"
fi
chmod 600 .env

echo "→ Service de la boutique…"
sed "s|__USER__|$USER|" deploy/bidi.service | sudo tee /etc/systemd/system/bidi.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable --now bidi

echo "→ HTTPS (Caddy)…"
sed "s|__SITE__|$CADDY_SITE|" deploy/Caddyfile | sudo tee /etc/caddy/Caddyfile >/dev/null
sudo systemctl reload caddy

echo "→ Sauvegarde automatique chaque nuit (14 jours gardés)…"
CRON="15 3 * * * cd /opt/bidi && sqlite3 data/shop.db \".backup data/backups/shop-\$(date +\\%F).db\" && tar -czf data/backups/uploads-\$(date +\\%F).tgz -C data uploads 2>/dev/null; find data/backups -mtime +14 -delete"
{ crontab -l 2>/dev/null | grep -v 'data/backups' || true; echo "$CRON"; } | crontab -

echo "✓ Terminé : $BASE"
