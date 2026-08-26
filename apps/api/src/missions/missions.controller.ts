import { Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { MissionsService } from "./missions.service";

@Controller("missions")
export class MissionsController {
  constructor(private readonly missionsService: MissionsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.missionsService.list(user.id);
  }

  @Post(":id/claim")
  claim(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.missionsService.claim(user.id, id);
  }
}
