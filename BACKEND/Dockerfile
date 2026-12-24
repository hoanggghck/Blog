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
# Chỉ cài deps cần cho production
RUN npm ci --omit=dev

# Copy dist từ build-stage
COPY --from=build-stage /app/dist ./dist

EXPOSE 3088
CMD ["node", "dist/main.js"]
