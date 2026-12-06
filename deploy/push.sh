#!/usr/bin/env bash
set -euo pipefail
HOST=${1:?"Usage : deploy/push.sh ubuntu@IP cle.pem"}
KEY=${2:-}
SSH=(ssh -o StrictHostKeyChecking=accept-new ${KEY:+-i "$KEY"})
cd "$(dirname "$0")/.."

"${SSH[@]}" "$HOST" 'sudo mkdir -p /opt/bidi && sudo chown "$USER": /opt/bidi'
rsync -az --delete -e "${SSH[*]}" \
  --exclude node_modules --exclude data --exclude .env --exclude venv --exclude .git \
  --exclude images/bidi.studio.tn \
  ./ "$HOST":/opt/bidi/
"${SSH[@]}" "$HOST" 'cd /opt/bidi && command -v npm >/dev/null && npm ci --omit=dev --no-audit --no-fund && (sudo systemctl restart bidi 2>/dev/null || true) || echo "Node pas encore installé : lancez deploy/setup.sh sur le serveur."'
echo "✓ Envoyé."
