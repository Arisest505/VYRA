import { Module } from "@nestjs/common";
import { AchievementsModule } from "../achievements/achievements.module";
import { IdempotencyModule } from "../idempotency/idempotency.module";
import { MissionsModule } from "../missions/missions.module";
import { DropEngineService } from "./drop-engine.service";
import { PacksController } from "./packs.controller";
import { PacksService } from "./packs.service";

@Module({
  imports: [IdempotencyModule, MissionsModule, AchievementsModule],
  controllers: [PacksController],
  providers: [PacksService, DropEngineService],
  exports: [DropEngineService],
})
export class PacksModule {}
