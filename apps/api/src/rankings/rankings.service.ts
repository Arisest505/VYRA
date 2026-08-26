import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";

@Injectable()
export class RankingsService {
  async getRankings() {
    const [profiles, ownership] = await Promise.all([
      prisma.profile.findMany({
        orderBy: { points: "desc" },
        take: 20,
        include: { user: { select: { id: true, username: true, image: true } } },
      }),
      prisma.cardOwnership.findMany({ select: { userId: true, cardId: true } }),
    ]);

    const pointsEntries = profiles.map((p, i) => ({
      rank: i + 1,
      username: p.user.username ?? "?",
      value: p.points,
    }));

    const uniqueByUser = new Map<string, Set<string>>();
    for (const o of ownership) {
      const set = uniqueByUser.get(o.userId) ?? new Set<string>();
      set.add(o.cardId);
      uniqueByUser.set(o.userId, set);
    }
    const uniqueEntries = [...uniqueByUser.entries()]
      .map(([userId, set]) => ({ userId, count: set.size }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    const userIds = uniqueEntries.map((e) => e.userId);
    const users = userIds.length
      ? await prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, username: true },
        })
      : [];
    const userById = new Map(users.map((u) => [u.id, u]));

    return [
      { code: "POINTS", name: "Puntos", entries: pointsEntries },
      {
        code: "UNIQUE_CARDS",
        name: "Cartas únicas",
        entries: uniqueEntries.map((e, i) => ({
          rank: i + 1,
          username: userById.get(e.userId)?.username ?? "?",
          value: e.count,
        })),
      },
    ];
  }
}
