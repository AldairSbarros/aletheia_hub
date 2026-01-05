# =====================================================
# STAGE 1: Build TypeScript → JavaScript (usando Babel)
# =====================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Copiar apenas package files primeiro (cache layer)
COPY package*.json ./
COPY tsconfig.json ./
COPY .babelrc ./

# Instalar dependências (incluindo dev para build)
RUN npm ci

# Copiar source code
COPY src ./src
COPY prisma ./prisma

# Build usando Babel (mais rápido e sem problemas de tipos)
RUN npm run build:prod

# =====================================================
# STAGE 2: Production Runtime
# =====================================================
FROM node:22-alpine AS production

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências de produção E Prisma
RUN npm ci --omit=dev && \
    npm install @prisma/client && \
    npm cache clean --force

# Copiar código compilado do builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# Gerar Prisma Client
RUN npx prisma generate

# Criar diretório de logs
RUN mkdir -p /app/logs && \
    chown -R node:node /app

# Usar usuário não-root (segurança)
USER node

# Expor porta
EXPOSE 3001

# Healthcheck melhorado
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => { process.exit(r.statusCode === 200 ? 0 : 1); });"

# Comando de start
CMD ["node", "dist/server.js"]
