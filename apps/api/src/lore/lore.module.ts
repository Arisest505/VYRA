import { Module } from "@nestjs/common";
import { LoreController } from "./lore.controller";
import { LoreService } from "./lore.service";
import { TranslationService } from "../common/services/translation.service";

@Module({
  controllers: [LoreController],
  providers: [LoreService, TranslationService],
})
export class LoreModule {}
