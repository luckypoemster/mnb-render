#!/bin/sh
cd /app/backend
php artisan migrate --force || true
php artisan config:clear || true
php-fpm -D
nginx
cd /app/frontend && npx next start -H 127.0.0.1 -p 3254 &
cd /app && node proxy.js
