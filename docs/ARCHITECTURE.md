# VYRA — Arquitectura

Documento de diseño técnico. Estado: **Fase 1 completada** (esqueleto del monorepo, infraestructura y entorno).

## 1. Visión general

```
                          ┌──────────────────────────┐
                          │        CDN / R2          │   arte, animaciones, avatares
                          └────────────┬─────────────┘
                                       │
  Cliente ──► apps/web (Next.js 16) ──► apps/api (NestJS 11) ──► PostgreSQL 16
                 Auth.js (sesión)          │                          ▲
                                           │                          │
                      ┌──────────┬─────────┼─────────┬──────────┐     │
                      │          │         │         │          │     │
                   Redis     BullMQ     Rate      Guard     Audit   Prisma
                  (cache)   (colas)   Limiter    RBAC/JWT   Logs   (ORM)
```

- **Frontend**: SSR/CSR con App Router. Nunca contiene lógica de negocio; solo solicita acciones al backend.
- **Backend**: Clean Architecture por dominio (`controller → service → repository → prisma`). Fuente de verdad de reglas, economía, RNG y antifraude.
- **Infra**: Postgres + Redis por Docker Compose. Storage S3-compatible (Cloudflare R2). Colas con BullMQ para tareas pesadas.

## 2. Principios

1. **El código define las reglas, el admin define el contenido.** Todo el contenido es configurable vía panel, sin desplegar código.
2. **Nunca confiar en el cliente.** Precio, probabilidad, recompensa, cantidad, resultado de pack y balance se obtienen siempre del backend/DB.
3. **Idempotencia** en pagos, webhooks, recompensas, retiros, aperturas y reclamos diarios.
4. **Separación estricta** de dinero real, puntos (ledger) y activos digitales.
5. **Seguridad por defecto**: RBAC, rate limiting, validación, CSRF, XSS, inyección SQL, cookies seguras, auditoría.

## 3. Módulos (backend)

| Dominio | Responsabilidad |
| --- | --- |
| `auth` | registro/login/logout, Google OAuth, sesiones, recuperación, verificación de email |
| `users` | perfil, estados (ACTIVE/SUSPENDED/BANNED/DELETED), estadísticas |
| `identity` | verificación (email/teléfono/KYC), risk score, señales antifraude |
| `catalog` | criaturas, núcleos, evoluciones, generaciones, colecciones, cartas, rarezas, variantes, arte |
| `inventory` | inventario (fuente de verdad de propiedad), fuentes, cantidades |
| `packs` | sobres, slots, reglas, Drop Engine (RNG), apertura, sobre diario |
| `missions` | misiones diarias y progreso |
| `events` | eventos programados, participación, preguntas/respuestas |
| `lore` | capítulos, media, publicación programada |
| `economy` | PointsLedger, historial de puntos |
| `rewards` | Reward Engine central (POINTS/PACK/CARD/COSMETIC/BADGE/TITLE) |
| `commerce` | órdenes, pagos, webhooks, reembolsos, canjes, retiros |
| `cosmetics` | avatares, marcos, fondos, iconos, títulos, equipamiento |
| `achievements` | logros y desbloqueo |
| `rankings` | rankings de coleccionistas |
| `admin` | CMS (dashboard, CRUD, auditoría) |
| `analytics` | métricas (DAU/WAU/MAU, ingresos, retención) |

## 4. Modelo de datos (resumen)

Entidades normalizadas, agrupadas por dominio (FKs, índices, constraints, timestamps, soft-delete donde aplique):

- **Identity**: `User`, `Account`, `Session`, `VerificationToken`, `Profile`, `Role`
- **Trust**: `Verification`, `RiskSignal`, `FraudSignal`, `DeviceFingerprint`
- **Catalog**: `Creature`, `Core`, `Evolution`, `Generation`, `Collection`, `Season`, `Card`, `CardVariant`, `Rarity`, `CardArt`, `CardAnimation`
- **Packs**: `Pack`, `PackRule`, `PackSlot`, `PackOpening`, `IdempotencyKey`
- **Inventory**: `Inventory`, `InventoryItem`, `CardOwnership`
- **Progression**: `Mission`, `MissionProgress`, `Event`, `EventParticipation`, `Question`, `Answer`
- **Lore**: `Lore`, `LoreChapter`, `LoreMedia`
- **Economy**: `PointsLedger`, `EconomyAccount`
- **Rewards**: `Reward`, `RewardGrant`
- **Cosmetics**: `Cosmetic`, `UserCosmetic`, `UserEquipment`
- **Commerce**: `Order`, `OrderItem`, `Payment`, `PaymentEvent`, `Redemption`, `Withdrawal`
- **Gamification**: `Achievement`, `UserAchievement`, `Ranking`, `RankingEntry`
- **Admin**: `AuditLog`, `AdminAction`

## 5. Decisiones técnicas clave

| Tema | Decisión | Justificación |
| --- | --- | --- |
| Auth | Auth.js v5 en Next.js; NestJS valida el mismo JWT (`AUTH_SECRET` compartido) | Sesión segura en navegador + backend como fuente de verdad |
| RNG / Drop Engine | Solo backend, con seed y resultado registrado | Prevención de fraude y auditoría |
| Prisma | **v6.19.3** (no v7) | v7 exige ESM + driver adapters, incompatible con NestJS CJS actual. Aviso `deepmerge-ts` es solo de CLI (build), no runtime. Migración a v7 planificada |
| Puntos | `PointsLedger` inmutable, nunca `user.points += x` directo | Auditabilidad e integridad |
| Pagos | Proveedor + webhooks + idempotencia; estados de orden | Nunca entregar activos por `payment_success` del cliente |
| Secretos | Solo env vars (`AUTH_SECRET` generado, `.env` gitignored) | Seguridad |

## 6. Roadmap

- **F1** Arquitectura + monorepo + infra + env ✅
- **F2** Database (schema Prisma + migraciones + seeds)
- **F3** Auth (Google + email, sesiones, roles)
- **F4** Core backend (guards, RBAC, rate limiting, auditoría, idempotencia)
- **F5** Core frontend (tema VYRA, landing)
- **F6** Cartas + criaturas · **F7** Colecciones · **F8** Inventario
- **F9** Sobres + Drop Engine · **F10** Apertura animada + sobre diario
- **F11** Puntos · **F12** Misiones · **F13** Eventos · **F14** Lore · **F15** Rewards
- **F16** Perfil + cosméticos · **F17** Admin (CMS)
- **F18** Pagos · **F19** Seguridad + antifraude · **F20** Testing · **F21** Producción

## 7. Flujos críticos (diseño)

### Apertura de pack (transacción atómica)
1. validar usuario y pack · 2. validar propiedad · 3. bloquear pack · 4. ejecutar RNG · 5. crear resultados · 6. agregar cartas · 7. registrar ledger · 8. registrar apertura → `COMMIT` (o `ROLLBACK`).

### Compra de pack
selecciona pack → crea orden (`PENDING`) → procesa pago → webhook confirma (`PAID`) → entrega pack al inventario. La entrega solo ocurre ante confirmación verificada del proveedor (idempotente).

## 8. Seguridad

RBAC (`USER`, `ADMIN`; preparado para `SUPER_ADMIN`, `MODERATOR`, `EDITOR`, `SUPPORT`, `FINANCE`), rate limiting por Redis, JWT, CSRF (Auth.js), validación con class-validator/zod, sanitización, cookies seguras, headers seguros, auditoría de acciones administrativas, señales antifraude con risk score (LOW/MEDIUM/HIGH/BLOCKED).
