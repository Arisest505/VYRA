# VYRA

Plataforma web de coleccionismo digital: cartas coleccionables de un universo original, sobres, recompensas, eventos, misiones y lore.

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| Backend | NestJS 11, TypeScript |
| Base de datos | PostgreSQL 16 |
| ORM | Prisma 6 |
| Cache / colas | Redis 7 |
| Auth | Auth.js v5 (Google OAuth + email/password) |
| Infra | Docker Compose |

## Prerequisitos

- Node.js >= 20 (`.nvmrc` apunta a 24)
- npm >= 10
- Docker + Docker Compose

## Inicio rápido

```bash
# 1. Instalar dependencias (monorepo npm workspaces)
npm install

# 2. Levantar PostgreSQL y Redis
npm run db:up

# 3. Generar el cliente de Prisma y aplicar migraciones
npm run db:generate
npm run db:migrate

# 4. Semilla de datos iniciales
npm run db:seed

# 5. Ejecutar en desarrollo (API en :4000, web en :3000)
npm run dev
```

> Cada aplicación tiene su propio archivo de entorno (`.env` / `.env.local`), copiado desde los `*.example`. Nunca committees secretos reales.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Arranca API + web en paralelo |
| `npm run build` | Compila todos los paquetes |
| `npm run lint` / `typecheck` / `test` | Calidad de código |
| `npm run db:up` / `db:down` / `db:logs` | Ciclo de vida de la infraestructura |
| `npm run db:generate` / `db:migrate` / `db:seed` / `db:studio` | Gestión de base de datos |
| `npm run test` | Pruebas unitarias (Jest) |

## Despliegue

Ver [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) para la guía de despliegue (Docker, CI, checklist de producción).

## Estructura

```
apps/
  web/          # Next.js 16 + Tailwind + Auth.js
  api/          # NestJS 11 (módulos por dominio)
packages/
  database/     # schema.prisma + cliente + seeds
  shared/       # zod schemas, enums, DTOs, constantes
  config/       # eslint + tsconfig compartidos
infrastructure/ # docker-compose (Postgres + Redis)
docs/           # arquitectura, API, seguridad, despliegue
```

Ver [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) para el diseño completo.
