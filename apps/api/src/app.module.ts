import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AppController } from "./app.controller";
import { AchievementsModule } from "./achievements/achievements.module";
import { AdminModule } from "./admin/admin.module";
import { AuditModule } from "./audit/audit.module";
import { CatalogModule } from "./catalog/catalog.module";
import { CollectionModule } from "./collection/collection.module";
import { ContentModule } from "./content/content.module";
import { CosmeticsModule } from "./cosmetics/cosmetics.module";
import { EconomyModule } from "./economy/economy.module";
import { EventsModule } from "./events/events.module";
import { InventoryModule } from "./inventory/inventory.module";
import { LoreModule } from "./lore/lore.module";
import { MissionsModule } from "./missions/missions.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { PacksModule } from "./packs/packs.module";
import { PaymentsModule } from "./payments/payments.module";
import { ProfileModule } from "./profile/profile.module";
import { RankingsModule } from "./rankings/rankings.module";
import { RewardsModule } from "./rewards/rewards.module";
import { StreakModule } from "./streak/streak.module";
import { AuthGuard } from "./common/guards/auth.guard";
import { RolesGuard } from "./common/guards/roles.guard";
import { IdempotencyModule } from "./idempotency/idempotency.module";
import { UsersModule } from "./users/users.module";
import { ProgressionModule } from "./progression/progression.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 100 }],
    }),
    AuditModule,
    UsersModule,
    IdempotencyModule,
    CatalogModule,
    CollectionModule,
    InventoryModule,
    PacksModule,
    EconomyModule,
    RewardsModule,
    MissionsModule,
    EventsModule,
    NotificationsModule,
    StreakModule,
    LoreModule,
    ContentModule,
    CosmeticsModule,
    ProfileModule,
    PaymentsModule,
    RankingsModule,
    AchievementsModule,
    AdminModule,
    ProgressionModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
