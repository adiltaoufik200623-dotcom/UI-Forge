#!/bin/sh
set -eu
umask 077
mkdir -p backend/var/studio
cp /opt/studio/*.html /opt/studio/*.json backend/var/studio/
if [ "${APP_ENV}" = testing ]; then
  for part in mobile ml studio agent-quota; do
    echo "Migrating $part"
    php -d zend.exception_ignore_args=1 "database/$part.php" up
  done
fi
exec "$@"
