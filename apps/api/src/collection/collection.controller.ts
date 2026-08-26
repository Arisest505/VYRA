import { Controller, Get, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { CollectionService } from "./collection.service";
import { ListOwnedCardsDto } from "./dto/list-owned-cards.dto";

@Controller("collection")
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Get("summary")
  getSummary(@CurrentUser() user: AuthenticatedUser) {
    return this.collectionService.getSummary(user.id);
  }

  @Get("progress")
  getProgress(@CurrentUser() user: AuthenticatedUser) {
    return this.collectionService.getProgress(user.id);
  }

  @Get("cards")
  listOwnedCards(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListOwnedCardsDto,
  ) {
    return this.collectionService.listOwnedCards(user.id, query);
  }
}
