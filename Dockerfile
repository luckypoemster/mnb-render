FROM php:8.3-fpm-bookworm

# System deps: nginx, node 20, php extensions Laravel/Filament need
RUN apt-get update && apt-get install -y --no-install-recommends \
      nginx curl unzip git libpng-dev libjpeg-dev libfreetype6-dev \
      libzip-dev libonig-dev libxml2-dev default-mysql-client \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip intl \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# backend (Laravel + Filament)
COPY backend/composer.json backend/composer.lock backend/
RUN cd backend && composer install --no-dev --no-scripts --no-autoloader --no-interaction

# frontend (Next.js SSR, force-dynamic: no API needed at build time)
COPY frontend/package*.json frontend/
RUN cd frontend && npm install --no-audit --no-fund

COPY . .

RUN cd backend && composer dump-autoload --optimize --no-scripts \
    && mkdir -p storage/framework/cache/data storage/framework/sessions \
       storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && ln -sfn /app/backend/storage/app/public /app/backend/public/storage

ARG NEXT_PUBLIC_API_URL=https://api-mnb.luckypoem.workers.dev
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN cd frontend && npm run build

COPY nginx.conf /etc/nginx/sites-available/default
ENV NODE_ENV=production
CMD ["sh", "start.sh"]
