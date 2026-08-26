import { Injectable } from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";

@Injectable()
export class AuditService {
  async log(
    input: Omit<Prisma.AuditLogCreateInput, "action" | "entity"> & {
      action: string;
      entity: string;
    },
  ): Promise<void> {
    await prisma.auditLog.create({ data: input });
  }
}
