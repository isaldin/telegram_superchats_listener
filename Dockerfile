# ─── Base ───
FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./

# ─── Dependencies ───
FROM base AS deps
RUN npm ci

# ─── Builder ───
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ─── Production ───
FROM node:22-alpine AS production
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

USER nodejs

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD pgrep -f "node dist/src/index.js" || exit 1

ENV NODE_ENV=production

CMD ["node", "dist/src/index.js"]
