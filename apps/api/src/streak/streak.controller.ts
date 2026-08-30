import { Controller, Get, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { StreakService } from "./streak.service";

@Controller("streak")
export class StreakController {
  constructor(private readonly streakService: StreakService) {}

  @Get()
  getStatus(@CurrentUser() user: AuthenticatedUser) {
    return this.streakService.getStatus(user.id);
  }

  @Post("check-in")
  checkIn(@CurrentUser() user: AuthenticatedUser) {
    return this.streakService.checkIn(user.id);
  }
}
