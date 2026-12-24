#!/bin/sh
# The settings are only known when the container starts, so they are cached here and not in the image.
set -e
php artisan config:cache
exec "$@"
