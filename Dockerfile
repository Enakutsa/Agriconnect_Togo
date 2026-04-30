FROM php:8.4-cli

# Cache bust: 2026-04-30
RUN apt-get update && apt-get install -y --no-install-recommends \
    git curl libpng-dev libonig-dev libxml2-dev libzip-dev \
    zip unzip libicu-dev libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql mbstring xml bcmath intl zip \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Node.js 20
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copy dependency files first for caching
COPY composer.json composer.lock ./
RUN composer install --optimize-autoloader --no-scripts --no-interaction

COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps && npm run build

# Copy rest of the app
COPY . .

# Set permissions (better with non-root user)
RUN chmod -R 775 storage bootstrap/cache

EXPOSE 8000

# Entrypoint script handles migrations and caching
ENTRYPOINT ["sh", "-c", "php artisan migrate --force && \
    php artisan storage:link && \
    php artisan config:cache && \
    php artisan route:cache && \
    php artisan serve --host=0.0.0.0 --port=8000"]
