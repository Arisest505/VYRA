import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import type { Prisma } from "@vyra/database";
import { RewardService } from "../rewards/rewards.service";

interface GlobalReward {
  type?: string;
  amount?: number;
  refId?: string;
}

@Injectable()
export class EventsService {
  constructor(private readonly rewards: RewardService) {}

  async list(userId: string) {
    const events = await prisma.event.findMany({
      where: { status: "ACTIVE", type: { not: "STREAK" } },
      include: {
        _count: { select: { questions: true } },
        participations: { where: { userId } },
      },
      orderBy: { createdAt: "asc" },
    });

    return events.map((e) => ({
      id: e.id,
      code: e.code,
      name: e.name,
      description: e.description,
      type: e.type,
      bannerUrl: e.bannerUrl,
      questionCount: e._count.questions,
      score: e.participations[0]?.score ?? 0,
      completed: e.participations[0]?.completed ?? false,
    }));
  }

  async getEvent(userId: string, eventId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        questions: {
          include: { answers: { orderBy: { order: "asc" } } },
          orderBy: { createdAt: "asc" },
        },
        participations: { where: { userId } },
      },
    });
    if (!event) {
      throw new NotFoundException("Evento no encontrado");
    }

    const answers = await prisma.userAnswer.findMany({
      where: { userId, questionId: { in: event.questions.map((q) => q.id) } },
      select: { questionId: true, correct: true },
    });
    const byQuestion = new Map<string, { attempts: number; correct: boolean }>();
    for (const a of answers) {
      const cur = byQuestion.get(a.questionId) ?? { attempts: 0, correct: false };
      cur.attempts += 1;
      if (a.correct) cur.correct = true;
      byQuestion.set(a.questionId, cur);
    }

    const questions = event.questions.map((q) => {
      const info = byQuestion.get(q.id) ?? { attempts: 0, correct: false };
      const isText = q.type === "TEXT";
      return {
        id: q.id,
        code: q.code,
        prompt: q.prompt,
        type: q.type,
        imageUrl: q.imageUrl,
        difficulty: q.difficulty,
        rewardPoints: q.rewardPoints,
        maxAttempts: q.maxAttempts ?? 1,
        attemptsUsed: info.attempts,
        attemptsLeft: Math.max(0, (q.maxAttempts ?? 1) - info.attempts),
        answeredCorrectly: info.correct,
        completed: info.attempts > 0,
        answers: isText ? [] : q.answers.map((a) => ({ id: a.id, text: a.text })),
      };
    });

    return {
      id: event.id,
      code: event.code,
      name: event.name,
      description: event.description,
      type: event.type,
      bannerUrl: event.bannerUrl,
      rewards: event.rewards,
      score: event.participations[0]?.score ?? 0,
      completed: event.participations[0]?.completed ?? false,
      questions,
    };
  }

  async answer(
    userId: string,
    eventId: string,
    questionId: string,
    input: { answerId?: string; text?: string },
  ) {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { answers: true },
    });
    if (!question || question.eventId !== eventId) {
      throw new BadRequestException("Pregunta inválida");
    }

    const maxAttempts = question.maxAttempts ?? 1;
    const attempts = await prisma.userAnswer.count({
      where: { userId, questionId },
    });

    const alreadyCorrect = await prisma.userAnswer.findFirst({
      where: { userId, questionId, correct: true },
    });
    if (alreadyCorrect) {
      throw new ConflictException("Ya respondiste correctamente esta pregunta");
    }
    if (attempts >= maxAttempts) {
      throw new BadRequestException("Sin intentos restantes para esta pregunta");
    }

    let correct = false;
    let answerId: string | null = null;
    let text: string | null = null;

    if (question.type === "TEXT") {
      const expected = question.answers
        .find((a) => a.isCorrect)
        ?.text.trim()
        .toLowerCase();
      const given = (input.text ?? "").trim().toLowerCase();
      correct = Boolean(expected && given === expected);
      text = input.text ?? "";
      answerId = question.answers.find((a) => a.isCorrect)?.id ?? null;
    } else {
      const chosen = question.answers.find((a) => a.id === input.answerId);
      if (!chosen) {
        throw new BadRequestException("Respuesta inválida");
      }
      correct = chosen.isCorrect;
      answerId = chosen.id;
    }

    const rewardPoints = correct ? question.rewardPoints ?? 0 : 0;

    await prisma.$transaction(async (tx) => {
      await tx.userAnswer.create({
        data: { userId, questionId, answerId, text, correct },
      });
      if (correct) {
        await tx.eventParticipation.upsert({
          where: { eventId_userId: { eventId, userId } },
          update: rewardPoints > 0 ? { score: { increment: rewardPoints } } : {},
          create: { eventId, userId, score: rewardPoints },
        });
        if (rewardPoints > 0) {
          await this.rewards.grant(
            userId,
            { type: "POINTS", amount: rewardPoints, source: "EVENT", sourceRef: questionId },
            tx,
          );
        }
      }
      await this.maybeCompleteEvent(tx, userId, eventId);
    });

    return {
      correct,
      correctAnswerId: correct ? answerId : null,
      rewardPoints,
      attemptsLeft: Math.max(0, maxAttempts - attempts - 1),
    };
  }

  private async maybeCompleteEvent(
    tx: Prisma.TransactionClient,
    userId: string,
    eventId: string,
  ): Promise<void> {
    const event = await tx.event.findUnique({
      where: { id: eventId },
      include: { questions: { select: { id: true, maxAttempts: true } } },
    });
    if (!event || event.questions.length === 0) return;

    const questionIds = event.questions.map((q) => q.id);
    const answers = await tx.userAnswer.findMany({
      where: { userId, questionId: { in: questionIds } },
      select: { questionId: true, correct: true },
    });

    const correctByQuestion = new Set<string>();
    const attemptsByQuestion = new Map<string, number>();
    for (const a of answers) {
      attemptsByQuestion.set(
        a.questionId,
        (attemptsByQuestion.get(a.questionId) ?? 0) + 1,
      );
      if (a.correct) correctByQuestion.add(a.questionId);
    }

    const allResolved = event.questions.every((q) => {
      const hasCorrect = correctByQuestion.has(q.id);
      const attempts = attemptsByQuestion.get(q.id) ?? 0;
      return hasCorrect || attempts >= (q.maxAttempts ?? 1);
    });
    if (!allResolved) return;

    await tx.eventParticipation.upsert({
      where: { eventId_userId: { eventId, userId } },
      update: { completed: true },
      create: { eventId, userId, completed: true },
    });

    const allCorrect = event.questions.every((q) => correctByQuestion.has(q.id));
    if (!allCorrect) return;

    const global = (event.rewards ?? null) as GlobalReward | null;
    if (global?.type) {
      await this.rewards.grant(
        userId,
        {
          type: global.type as "POINTS" | "PACK" | "COSMETIC",
          amount: global.amount,
          refId: global.refId,
          source: "EVENT",
          sourceRef: eventId,
        },
        tx,
      );
    }
  }
}
