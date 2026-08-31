import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";
import { CatalogService } from "./catalog.service";
import { ListCardsQueryDto } from "./dto/list-cards.dto";

@Public()
@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("rarities")
  listRarities() {
    return this.catalogService.listRarities();
  }

  @Get("generations")
  listGenerations(@Query("lang") lang?: string) {
    return this.catalogService.listGenerations(lang);
  }

  @Get("collections")
  listCollections(@Query("lang") lang?: string) {
    return this.catalogService.listCollections(lang);
  }

  @Get("cards")
  listCards(@Query() query: ListCardsQueryDto, @Query("lang") lang?: string) {
    return this.catalogService.listCards(query, lang);
  }

  @Get("cards/:code")
  getCard(@Param("code") code: string, @Query("lang") lang?: string) {
    return this.catalogService.getCard(code, lang);
  }

  @Get("creatures/:id")
  getCreature(@Param("id") id: string, @Query("lang") lang?: string) {
    return this.catalogService.getCreature(id, lang);
  }
}
