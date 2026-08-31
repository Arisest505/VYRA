FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY . .

RUN npm ci \
  && npm run db:generate \
  && npm run build -w @vyra/database \
  && npm run build -w @vyra/shared \
  && npm run build -w @vyra/api

ENV NODE_ENV=production

WORKDIR /app/apps/api

EXPOSE 4000
CMD ["sh", "-c", "cd /app && npm run prisma:deploy -w @vyra/database && node apps/api/dist/main.js"]
