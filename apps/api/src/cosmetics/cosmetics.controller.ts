import { Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { CosmeticsService } from "./cosmetics.service";

@Controller("cosmetics")
export class CosmeticsController {
  constructor(private readonly cosmeticsService: CosmeticsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.cosmeticsService.list(user.id);
  }

  @Post(":id/buy")
  buy(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.cosmeticsService.buy(user.id, id);
  }

  @Post(":id/equip")
  equip(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.cosmeticsService.equip(user.id, id);
  }
}
