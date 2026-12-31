#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${BACKUP_DIR:?}" "${MYSQL_OPTIONS:?}" "${FORGE_DATA:?}"
mkdir -p "$BACKUP_DIR"
out=$(mktemp -d "$BACKUP_DIR/forge-$(date -u +%Y%m%dT%H%M%S)-XXXXXXXX")
mysqldump --defaults-extra-file="$MYSQL_OPTIONS" --no-tablespaces --single-transaction --set-gtid-purged=OFF ui_forge | gzip >"$out/mysql.sql.gz"
gzip -t "$out/mysql.sql.gz"
files=()
for f in objects owner.key studio-uploads; do if [[ -e "$FORGE_DATA/$f" ]]; then files+=("$f"); fi; done
if (( ${#files[@]} )); then
  tar -czf "$out/private.tar.gz" -C "$FORGE_DATA" "${files[@]}"
  tar -tzf "$out/private.tar.gz" >/dev/null
fi
(cd "$out"
  artifacts=(mysql.sql.gz)
  if [[ -f private.tar.gz ]]; then artifacts+=(private.tar.gz); fi
  if command -v sha256sum >/dev/null; then
    sha256sum "${artifacts[@]}" >SHA256
    sha256sum -c SHA256
  else
    shasum -a 256 "${artifacts[@]}" >SHA256
    shasum -a 256 -c SHA256
  fi
)
touch "$out/COMPLETE"
