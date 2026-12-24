# The API, the queue worker, the scheduler and the release step all run from this one image. Build it from the root of
# the repository, because the mail templates come from emails/.

FROM node:24-alpine AS mail-templates
WORKDIR /source/emails
COPY emails/package.json emails/package-lock.json ./
RUN npm ci
COPY emails/ ./
COPY backend/resources/views/ /source/backend/resources/views/
RUN npm run deploy

FROM composer:2 AS packages
WORKDIR /app
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --ignore-platform-reqs --no-interaction
COPY backend/ ./
RUN composer dump-autoload --optimize --no-dev --no-scripts

FROM dunglas/frankenphp:1-php8.5-alpine
RUN install-php-extensions pdo_pgsql redis intl pcntl opcache
ENV SERVER_NAME=:8000 SERVER_ROOT=/app/public
WORKDIR /app
COPY --from=packages /app ./
COPY --from=mail-templates /source/backend/resources/views/emails ./resources/views/emails
COPY backend/docker/start.sh /usr/local/bin/start
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && printf 'upload_max_filesize=10M\npost_max_size=12M\n' > "$PHP_INI_DIR/conf.d/uploads.ini" \
    && chmod +x /usr/local/bin/start \
    && mkdir -p storage/app/public storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && php artisan package:discover \
    && php artisan storage:link \
    && chown -R www-data:www-data storage bootstrap/cache /data/caddy /config/caddy
USER www-data
EXPOSE 8000
ENTRYPOINT ["start"]
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
