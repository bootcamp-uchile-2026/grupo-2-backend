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

COPY --from=builder --chown=1003:1003 /app/dist ./dist

# Crear directorios persistentes y asignar permisos
RUN mkdir -p /app/ARCHIVOS /app/logs \
    && chown -R 1003:1003 /app/ARCHIVOS /app/logs

# Ejecutar la aplicación sin privilegios root
USER 1003:1003

EXPOSE 3000

CMD ["node", "dist/main.js"]
