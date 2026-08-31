import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Public } from "../common/decorators/public.decorator";
import type { AuthenticatedUser } from "../common/types";
import { OpenPackDto } from "./dto/open-pack.dto";
import { PacksService } from "./packs.service";

@Controller("packs")
export class PacksController {
  constructor(private readonly packsService: PacksService) {}

  @Public()
  @Get()
  listPacks(@Query("lang") lang?: string) {
    return this.packsService.listPacks(lang);
  }

  @Public()
  @Get(":id")
  getPack(@Param("id") id: string, @Query("lang") _lang?: string) {
    return this.packsService.getPack(id);
  }

  @Post(":id/open")
  openPack(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() body: OpenPackDto,
  ) {
    return this.packsService.openPack(user.id, id, body.idempotencyKey);
  }

  @Post("daily/claim")
  claimDaily(@CurrentUser() user: AuthenticatedUser) {
    return this.packsService.claimDaily(user.id);
  }
}
