# Installation and deployment

## Manual isolated demo

Use PHP 8.3+ with PDO MySQL, curl, GD with WebP, mbstring, XMLWriter, sodium and ZIP, Composer 2, MySQL 8, Node 22, Flutter 3.24.4 and Python 3.12. Run from the root. Use an empty disposable MySQL instance with a database created with `CREATE DATABASE ui_forge_test CHARACTER SET utf8mb4 COLLATE utf8mb4_bin` and a dedicated user with schema rights on that database only. Supply DB_USER and DB_PASSWORD in your terminal using a secret manager. Use a private MySQL client configuration for the import.

```sh
export APP_ENV=testing APP_URL=http://127.0.0.1:3097
export DB_DSN='mysql:host=127.0.0.1;port=3306;dbname=ui_forge_test;charset=utf8mb4'
composer install -d backend --no-scripts --no-plugins
(cd frontend && npm ci && npm run build)
(cd mobile && flutter pub get && flutter build web --pwa-strategy=none --no-web-resources-cdn --base-href /mobile/)
sed -e '/^CREATE DATABASE/d' -e 's/ui_forge/ui_forge_test/g' database/ui_forge.sql | mysql ui_forge_test
for step in mobile ml studio agent-quota; do php "database/$step.php" up || exit 1; done
python3 -B machine-learning/api_texte.py &
php -S 127.0.0.1:3097 -t frontend/dist backend/router.php
```

Only use the import on a fresh database. The empty schema is for inspection. The initial catalogue and follow-up migrations together create the working schema. Use the testing outbox described in the main README. The local Compose stack is an alternative to these commands. Never expose its testing mode or development server to the Internet.

## Private Linux installation

Compile artifacts in a trusted environment. Configure a non-root service user, persistent MySQL and private storage for backend/var. Use the production Nginx and PHP-FPM examples after replacing forge.example with a domain you control and provisioning the FPM socket. Forward every request to the PHP router. Never expose the repository, uploads, logs, backups, SQL or build directories as static roots. Set APP_ENV=production explicitly and APP_URL to a single HTTPS origin. Set PAYPAL_MODE=live only as the production configuration safeguard. The public edition strips merchant credentials and cannot process live purchases. The environment example is a list of settings, not an automatically loaded file.

Provision the initial SQL with a migration account. Use MIGRATION_USER and MIGRATION_PASSWORD only during migrations. Review database privileges for the actual MySQL account and host before launch. Configure SMTP and verified sender records. Complete fresh TOTP enrollment on the server after personally checking the verified owner identity. Use php backend/owner.php with that verified numeric ID in a private terminal. Register /api/auth/callback/google and /api/auth/callback/github on the HTTPS origin. Never use test identities or copy development sessions to the server.

The classifier runs on loopback port 8765. To enable optional local embeddings, provision a service home, run bash machine-learning/setup-vectors.command as that account and enable the supplied systemd units. Set HOME consistently for PHP and the vector process. Keep 8766 private, then run php database/studio-index.php. Use the local retrieval fallback if weights are unavailable. Generation requires an explicitly confirmed unbilled project, server-only key and a separate privacy review. Keep it disabled until those conditions are verified.

Issue HTTPS certificates via the HTTP challenge path in nginx.conf, enable automatic renewal and reload Nginx after renewal. Run deploy/health.py with APP_URL and alert on failures. Schedule deploy/backup.sh with private MYSQL_OPTIONS, FORGE_DATA and BACKUP_DIR values, encrypt off-site copies, test restoration on a separate host and verify a reboot before serving visitors. The templates do not provision cloud services or guarantee a free hosting period.
