import { Controller, Get, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { EconomyService } from "./economy.service";

@Controller("economy")
export class EconomyController {
  constructor(private readonly economyService: EconomyService) {}

  @Get("balance")
  balance(@CurrentUser() user: AuthenticatedUser) {
    return this.economyService.balance(user.id);
  }

  @Get("ledger")
  ledger(@CurrentUser() user: AuthenticatedUser, @Query("page") page?: string) {
    return this.economyService.ledger(user.id, Number(page) || 1, 20);
  }
}
