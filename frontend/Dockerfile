FROM node:20-alpine AS base
WORKDIR /app

# Dependencies
FROM base AS deps
COPY package*.json ./
RUN npm ci

# Build
FROM deps AS builder
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
COPY . .
RUN npm run build

# Runtime – nur dist, kein Node nötig (Nginx serviert static files)
FROM alpine:3.19 AS runner
RUN apk add --no-cache nginx

COPY --from=builder /app/dist /usr/share/nginx/html

# Minimal nginx config für SPA (alle routes → index.html)
RUN printf 'server {\n\
  listen 8080;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  location / {\n\
    try_files $uri $uri/ /index.html;\n\
  }\n\
}\n' > /etc/nginx/http.d/default.conf

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
