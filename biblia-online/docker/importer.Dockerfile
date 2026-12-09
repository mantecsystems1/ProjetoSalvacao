# syntax=docker/dockerfile:1

FROM node:20-alpine AS build
WORKDIR /app

COPY imports/package*.json ./
RUN npm ci

COPY imports ./
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV IMPORTS_DIR=/imports

COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

CMD ["node", "dist/importer.js"]
