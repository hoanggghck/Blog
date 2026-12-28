# ---- Base stage ----
FROM node:24-alpine AS base
WORKDIR /app
COPY package*.json ./
# Install the exact versions from the lockfile
RUN npm ci

# ---- Development stage ----
FROM base AS dev-stage
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---- Build stage ----
FROM base AS build-stage
COPY . .
# Next.js writes it into the scripts for the browser, so a new value needs a new build
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
RUN npm run build

# ---- Production stage ----
FROM node:24-alpine AS production-stage
WORKDIR /app
ENV NODE_ENV=production
# Docker sets this to the name of the container, and the server would listen only there
ENV HOSTNAME=0.0.0.0
COPY --from=build-stage /app/public ./public
# The server stores resized images in .next, so the folder has to belong to its user
COPY --from=build-stage --chown=node:node /app/.next/standalone ./
COPY --from=build-stage --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000
CMD ["node", "server.js"]
