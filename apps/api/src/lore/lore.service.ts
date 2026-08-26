import { Injectable, NotFoundException } from "@nestjs/common";
import { prisma } from "@vyra/database";

@Injectable()
export class LoreService {
  listChapters() {
    return prisma.loreChapter.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { order: "asc" },
      select: {
        id: true,
        code: true,
        title: true,
        coverUrl: true,
        order: true,
        publishedAt: true,
      },
    });
  }

  async getChapter(id: string) {
    const chapter = await prisma.loreChapter.findFirst({
      where: { id, status: "PUBLISHED" },
      include: { media: { orderBy: { order: "asc" } } },
    });
    if (!chapter) {
      throw new NotFoundException("Capítulo no encontrado");
    }
    return chapter;
  }
}
