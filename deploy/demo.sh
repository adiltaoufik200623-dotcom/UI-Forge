#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
mkdir -p deploy/secrets
if [[ ! -s deploy/secrets/demo.env ]]; then
  printf 'DB_PASSWORD=%s\n' "$(openssl rand -hex 32)" >deploy/secrets/demo.env
fi
(cd mobile && flutter pub get && flutter build web --pwa-strategy=none --no-web-resources-cdn --base-href /mobile/)
docker compose --env-file deploy/secrets/demo.env up -d --build --wait
echo 'Open http://127.0.0.1:3097/ and http://127.0.0.1:3097/mobile/'
