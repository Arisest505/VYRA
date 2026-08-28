FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY . .

RUN npm ci \
  && npm run db:generate \
  && npm run build -w @vyra/database \
  && npm run build -w @vyra/shared \
  && npm run build -w @vyra/web

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app/apps/web

EXPOSE 3000
CMD ["npx", "next", "start"]
