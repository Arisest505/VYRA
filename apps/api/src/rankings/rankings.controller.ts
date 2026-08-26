import { Controller, Get } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";
import { RankingsService } from "./rankings.service";

@Public()
@Controller("rankings")
export class RankingsController {
  constructor(private readonly rankingsService: RankingsService) {}

  @Get()
  getRankings() {
    return this.rankingsService.getRankings();
  }
}
