import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";

export interface IdempotencyResult<T> {
  result: T | null;
  wasAlreadyProcessed: boolean;
}

@Injectable()
export class IdempotencyService {
  async execute<T>(
    key: string,
    operation: string,
    fn: () => Promise<T>,
  ): Promise<IdempotencyResult<T>> {
    const existing = await prisma.idempotencyKey.findUnique({ where: { key } });
    if (existing?.status === "COMPLETED") {
      return { result: null, wasAlreadyProcessed: true };
    }

    await prisma.idempotencyKey.upsert({
      where: { key },
      update: { status: "PROCESSING" },
      create: { key, operation, status: "PROCESSING" },
    });

    try {
      const result = await fn();
      await prisma.idempotencyKey.update({
        where: { key },
        data: { status: "COMPLETED" },
      });
      return { result, wasAlreadyProcessed: false };
    } catch (error) {
      await prisma.idempotencyKey
        .update({ where: { key }, data: { status: "FAILED" } })
        .catch(() => undefined);
      throw error;
    }
  }
}
