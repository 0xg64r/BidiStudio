#!/usr/bin/env bash
set -euo pipefail
HOST=${1:?"Usage : deploy/push.sh ubuntu@IP cle.pem"}
KEY=${2:-}
SSH=(ssh -o StrictHostKeyChecking=accept-new ${KEY:+-i "$KEY"})
cd "$(dirname "$0")/.."

"${SSH[@]}" "$HOST" 'sudo mkdir -p /opt/bidi && sudo chown "$USER": /opt/bidi'
rsync -az --delete -e "${SSH[*]}" \
  --exclude '/images/bidi.studio.tn/' --exclude '.*' --exclude '*.pem' --exclude '*.key' \
  --include '/index.html' --include '/package.json' --include '/package-lock.json' \
  --include '/css/***' --include '/js/***' --include '/server/***' --include '/deploy/***' --include '/images/***' \
  --exclude '*' \
  ./ "$HOST":/opt/bidi/
"${SSH[@]}" "$HOST" 'cd /opt/bidi && command -v npm >/dev/null && npm ci --omit=dev --no-audit --no-fund && chmod 600 .env 2>/dev/null; chmod 700 data 2>/dev/null; (sudo systemctl restart bidi 2>/dev/null || true) || echo "Node pas encore installé : lancez deploy/setup.sh sur le serveur."'
echo "✓ Envoyé."
