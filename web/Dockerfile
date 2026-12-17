# The AI Teacher web app. Build context is the repo root (see docker-compose.yml).
# Stage 1 builds the React app. Stage 2 serves it with Nginx and proxies /api to the API.
# syntax=docker/dockerfile:1

FROM node:25-alpine AS build
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ .
RUN npm run build

FROM nginx:1.29-alpine
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /web/dist /usr/share/nginx/html
EXPOSE 80
