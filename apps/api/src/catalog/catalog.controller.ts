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
  listGenerations() {
    return this.catalogService.listGenerations();
  }

  @Get("collections")
  listCollections() {
    return this.catalogService.listCollections();
  }

  @Get("cards")
  listCards(@Query() query: ListCardsQueryDto) {
    return this.catalogService.listCards(query);
  }

  @Get("cards/:code")
  getCard(@Param("code") code: string) {
    return this.catalogService.getCard(code);
  }

  @Get("creatures/:id")
  getCreature(@Param("id") id: string) {
    return this.catalogService.getCreature(id);
  }
}
