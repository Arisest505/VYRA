import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@vyra/database";
import { TranslationService } from "../common/services/translation.service";

@Injectable()
export class LoreService {
  constructor(private readonly translation: TranslationService) {}

  async listChapters(lang?: string) {
    const chapters = await prisma.loreChapter.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { order: "asc" },
      select: {
        id: true,
        code: true,
        title: true,
        content: true,
        coverUrl: true,
        order: true,
        publishedAt: true,
      },
    });
    if (lang === "en") {
      return Promise.all(
        chapters.map(async (c) => ({
          ...c,
          title: (await this.translation.translate(c.title, "en")) ?? c.title,
          content: (await this.translation.translate(c.content, "en")) ?? c.content,
        })),
      );
    }
    return chapters;
  }

  async getChapter(id: string, lang?: string) {
    const chapter = await prisma.loreChapter.findFirst({
      where: { id, status: "PUBLISHED" },
      include: { media: { orderBy: { order: "asc" } } },
    });
    if (!chapter) {
      throw new NotFoundException("Capítulo no encontrado");
    }
    if (lang === "en") {
      chapter.title = (await this.translation.translate(chapter.title, "en")) ?? chapter.title;
      chapter.content = (await this.translation.translate(chapter.content, "en")) ?? chapter.content;
      if (chapter.media) {
        for (const m of chapter.media) {
          if (m.caption) m.caption = (await this.translation.translate(m.caption, "en")) ?? m.caption;
        }
      }
    }
    return chapter;
  }
}
