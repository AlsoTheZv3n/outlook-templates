FROM node:20-alpine AS base
WORKDIR /app

# Dependencies
FROM base AS deps
COPY package*.json ./
RUN npm ci --omit=dev

# Runtime
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3001

# SQLite braucht build tools in alpine
RUN apk add --no-cache python3 make g++

COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
COPY package.json ./

# DB-Datei in persistentes Volume
ENV DB_PATH=/app/data/templates.db
RUN mkdir -p /app/data

EXPOSE 3001
CMD ["node", "src/server.js"]
