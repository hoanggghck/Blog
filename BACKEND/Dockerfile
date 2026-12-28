# ---- Base stage ----
FROM node:24-alpine AS base
WORKDIR /app
COPY package*.json ./

# ---- Development stage ----
FROM base AS dev-stage
# Install the exact versions from the lockfile, dev dependencies included
RUN npm ci

# Copy toàn bộ source
COPY . .

# Expose port
EXPOSE 3088

# Chạy dev (hot reload)
CMD ["npm", "run", "wdev"]

# ---- Build stage ----
FROM base AS build-stage
# Install the exact versions from the lockfile
RUN npm ci
COPY . .
RUN npm run build

# ---- Production stage ----
FROM base AS production-stage
# Turns on the production safety checks (JWT_SECRET strength, no db:reset)
ENV NODE_ENV=production
# Without the packages that only a developer needs, and without the copies that npm keeps
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build-stage /app/dist ./dist
# The only folders that the server writes to. A new volume takes over their owner
RUN mkdir -p logs public/images && chown node:node logs public/images

USER node
EXPOSE 3088
CMD ["node", "dist/main.js"]
