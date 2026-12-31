FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/database/seeds/images ./dist/database/seeds/images

RUN mkdir -p /app/ARCHIVOS /app/logs && chown node:node /app/ARCHIVOS /app/logs

USER node

EXPOSE 3000

CMD ["sh", "-c", "npm run migration:run:prod && exec node dist/main.js"]
