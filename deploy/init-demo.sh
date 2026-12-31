# Sourced by the official MySQL image on the first startup only.
sed -e '/^CREATE DATABASE/d' -e 's/ui_forge/ui_forge_test/g' /opt/catalog.sql | docker_process_sql --database=ui_forge_test
