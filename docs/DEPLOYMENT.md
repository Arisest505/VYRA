# VYRA — Despliegue

Guía para desplegar VYRA en producción.

## Requisitos

- Node.js >= 20 (recomendado 22 LTS)
- npm >= 10
- Docker + Docker Compose (para contenedores)
- PostgreSQL 16 + Redis 7
- Un dominio con HTTPS (obligatorio para pagos con Mercado Pago)

## Variables de entorno

Nunca commits secrets. Copia los `.env.example` a `.env` (API) y `.env.local` (web) y completa los valores.

| Variable | Dónde | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | api, web | Cadena de conexión de PostgreSQL |
| `REDIS_URL` | api | Cadena de conexión de Redis |
| `AUTH_SECRET` | api, web | Secreto compartido de Auth.js (genera con `openssl rand -base64 32`) |
| `AUTH_URL` | web | URL pública del frontend |
| `APP_URL` | api | URL pública HTTPS para redirecciones/webhooks de pagos |
| `WEB_ORIGIN` | api | Origen del frontend (CORS) |
| `RESEND_API_KEY` / `EMAIL_FROM` | api, web | Email transaccional (Resend) |
| `MERCADOPAGO_ACCESS_TOKEN` | api | Token de Mercado Pago |
| `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY` | web | Clave pública (expuesta al navegador) |
| `R2_*` | api | Almacenamiento S3-compatible (Cloudflare R2) |

## Migraciones de base de datos

```bash
npm run db:generate      # genera el cliente de Prisma
npm run db:migrate       # aplica migraciones (dev)
npm run db:deploy        # aplica migraciones (produccion, no interactivo)
npm run db:seed          # datos iniciales (opcional)
```

En producción usa **`prisma migrate deploy`** (`npm run db:deploy`), nunca `migrate dev`.

## Despliegue con Docker Compose

```bash
# 1. Configura las variables en infrastructure/.env (ver .env.example)
# 2. Levanta el stack completo (postgres, redis, api, web)
docker compose -f infrastructure/docker-compose.prod.yml up -d --build

# 3. Aplica las migraciones
docker compose -f infrastructure/docker-compose.prod.yml exec api npx prisma migrate deploy
```

Los servicios:
- **web** → puerto 3000 (Next.js)
- **api** → puerto 4000 (NestJS)
- **postgres** → 5432, **redis** → 6379 (internos)

## CI/CD

El workflow `.github/workflows/ci.yml` ejecuta en cada push/PR: install → generate → build → test → typecheck.

## Checklist de producción

1. **HTTPS**: `APP_URL` debe ser HTTPS y accesible públicamente (Mercado Pago exige HTTPS en `back_urls`/`notification_url`). En local usa un túnel (ngrok/cloudflared).
2. **`AUTH_SECRET`**: genera uno fuerte y mantenlo en el gestor de secretos.
3. **`AUTH_COOKIE_NAME`**: usa `__Secure-authjs.session-token` (con prefijo `__Secure-`) cuando sirvas por HTTPS.
4. **Base de datos**: usa credenciales fuertes, respaldo y `migrate deploy` (no `db push`).
5. **Email**: verifica tu dominio en Resend y setea `EMAIL_FROM`.
6. **Rate limiting / antifraude**: el `risk score` y las señales antifraude (F19) se recomiendan antes de habilitar retiros monetarios.
7. **Observabilidad**: `GET /api/health` para health checks de balanceadores.

## Estructura

```
apps/web/Dockerfile           # imagen del frontend (Next.js)
apps/api/Dockerfile           # imagen del backend (NestJS)
infrastructure/docker-compose.yml        # dev (solo postgres + redis)
infrastructure/docker-compose.prod.yml   # stack completo
.github/workflows/ci.yml      # CI
```
