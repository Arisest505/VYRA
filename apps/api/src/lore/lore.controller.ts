import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";
import { LoreService } from "./lore.service";

@Public()
@Controller("lore")
export class LoreController {
  constructor(private readonly loreService: LoreService) {}

  @Get()
  listChapters(@Query("lang") lang?: string) {
    return this.loreService.listChapters(lang);
  }

  @Get(":id")
  getChapter(@Param("id") id: string, @Query("lang") lang?: string) {
    return this.loreService.getChapter(id, lang);
  }
}
