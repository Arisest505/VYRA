import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { RewardService } from "./rewards.service";

@Controller("rewards")
export class RewardsController {
  constructor(private readonly rewards: RewardService) {}

  @Get()
  listPrizes() {
    return this.rewards.listPrizes();
  }

  @Post(":id/redeem")
  redeem(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.rewards.redeem(user.id, id, body.data as Record<string, unknown> | undefined);
  }
}
