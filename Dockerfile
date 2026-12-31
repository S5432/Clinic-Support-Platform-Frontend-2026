# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# Stage 1: build the static bundle
# ---------------------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
# Reproducible installs when the lockfile is committed (it should be).
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# Stage 2: nginx (non-root, listens on 8080) serving the bundle.
# Config is injected at CONTAINER START from environment variables (API_URL, ...),
# so the same image runs in staging and production without rebuilding.
# ---------------------------------------------------------------------------
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
USER root
RUN rm -f /etc/nginx/conf.d/default.conf \
 && mkdir -p /etc/nginx/snippets /opt/nginx-templates \
 && chown -R 101:0 /etc/nginx/conf.d /etc/nginx/snippets \
 && chmod -R g+w /etc/nginx/conf.d /etc/nginx/snippets
COPY --from=build --chown=101:0 /app/dist /usr/share/nginx/html
COPY docker/nginx/ /opt/nginx-templates/
COPY --chmod=755 docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
# The start-up script rewrites this file, so the nginx user must own it.
RUN chown 101:0 /usr/share/nginx/html/config.js && chmod 664 /usr/share/nginx/html/config.js
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
