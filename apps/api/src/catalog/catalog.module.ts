import { Module } from "@nestjs/common";
import { CatalogController } from "./catalog.controller";
import { CatalogService } from "./catalog.service";
import { TranslationService } from "../common/services/translation.service";

@Module({
  controllers: [CatalogController],
  providers: [CatalogService, TranslationService],
})
export class CatalogModule {}
