#!/bin/sh
set -eu
umask 077
mkdir -p backend/var/studio
cp /opt/studio/*.html /opt/studio/*.json backend/var/studio/
if [ "${APP_ENV}" = testing ]; then
  for part in mobile ml studio agent-quota; do php "database/$part.php" up; done
fi
exec "$@"
