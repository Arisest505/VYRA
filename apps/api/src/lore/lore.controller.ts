import { Controller, Get, Param } from "@nestjs/common";
import { Public } from "../common/decorators/public.decorator";
import { LoreService } from "./lore.service";

@Public()
@Controller("lore")
export class LoreController {
  constructor(private readonly loreService: LoreService) {}

  @Get()
  listChapters() {
    return this.loreService.listChapters();
  }

  @Get(":id")
  getChapter(@Param("id") id: string) {
    return this.loreService.getChapter(id);
  }
}
