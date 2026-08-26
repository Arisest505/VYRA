import { BadRequestException, Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";

type Db = Prisma.TransactionClient | typeof prisma;

@Injectable()
export class EconomyService {
  async balance(userId: string) {
    const profile = await prisma.profile.findUnique({ where: { userId } });
    return { points: profile?.points ?? 0 };
  }

  async credit(
    userId: string,
    amount: number,
    source: string,
    sourceRef?: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const db: Db = tx ?? prisma;
    const profile = await db.profile.upsert({
      where: { userId },
      update: { points: { increment: amount } },
      create: { userId, points: amount },
    });
    await db.pointsLedger.create({
      data: {
        userId,
        amount,
        type: "CREDIT",
        source,
        sourceRef,
        balanceAfter: profile.points,
      },
    });
    return profile.points;
  }

  async debit(
    userId: string,
    amount: number,
    source: string,
    sourceRef?: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const db: Db = tx ?? prisma;
    const profile = await db.profile.findUnique({ where: { userId } });
    if (!profile || profile.points < amount) {
      throw new BadRequestException("Puntos insuficientes");
    }
    const updated = await db.profile.update({
      where: { userId },
      data: { points: { decrement: amount } },
    });
    await db.pointsLedger.create({
      data: {
        userId,
        amount: -amount,
        type: "DEBIT",
        source,
        sourceRef,
        balanceAfter: updated.points,
      },
    });
    return updated.points;
  }

  async ledger(userId: string, page = 1, limit = 20) {
    const [total, entries] = await Promise.all([
      prisma.pointsLedger.count({ where: { userId } }),
      prisma.pointsLedger.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);
    return { total, page, limit, totalPages: Math.ceil(total / limit), entries };
  }
}
