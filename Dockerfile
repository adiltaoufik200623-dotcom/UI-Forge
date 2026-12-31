FROM node:22-bookworm-slim AS web
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --ignore-scripts
COPY frontend/ ./
RUN npm run build

FROM php:8.3-fpm-bookworm AS api
RUN apt-get update && apt-get install -y --no-install-recommends libzip-dev libpng-dev libjpeg-dev libwebp-dev libfreetype-dev libxml2-dev unzip \
 && docker-php-ext-configure gd --with-jpeg --with-webp --with-freetype \
 && docker-php-ext-install -j2 gd zip pdo_mysql opcache \
 && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY backend/ backend/
RUN composer install -d backend --no-dev --no-plugins --no-scripts --prefer-dist --no-interaction
COPY database/ database/
COPY frontend/ frontend/
COPY machine-learning/bridge.php machine-learning/
COPY mobile/ mobile/
COPY --from=web /app/frontend/dist frontend/dist
COPY --from=web /app/backend/var/studio /opt/studio
COPY deploy/entrypoint.sh /opt/start
RUN test -s mobile/build/web/main.dart.js && mkdir -p backend/var/studio backend/var/testing && chown -R www-data:www-data backend/var && chmod 700 backend/var backend/var/*
USER www-data
ENTRYPOINT ["sh","/opt/start"]
CMD ["php","-S","0.0.0.0:3000","-t","frontend/dist","backend/router.php"]
