import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { prisma } from "@vyra/database";
import { RewardService } from "../rewards/rewards.service";

@Injectable()
export class EventsService {
  constructor(private readonly rewards: RewardService) {}

  async list(userId: string) {
    const events = await prisma.event.findMany({
      where: { status: "ACTIVE" },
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
    const answeredMap = new Map(answers.map((a) => [a.questionId, a.correct]));

    const questions = event.questions.map((q) => ({
      id: q.id,
      code: q.code,
      prompt: q.prompt,
      difficulty: q.difficulty,
      rewardPoints: q.rewardPoints,
      answered: answeredMap.has(q.id),
      answeredCorrectly: answeredMap.get(q.id) ?? false,
      // No se expone la respuesta correcta.
      answers: q.answers.map((a) => ({ id: a.id, text: a.text })),
    }));

    return {
      id: event.id,
      code: event.code,
      name: event.name,
      description: event.description,
      type: event.type,
      bannerUrl: event.bannerUrl,
      score: event.participations[0]?.score ?? 0,
      questions,
    };
  }

  async answer(
    userId: string,
    eventId: string,
    questionId: string,
    answerId: string,
  ) {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { answers: true },
    });
    if (!question || question.eventId !== eventId) {
      throw new BadRequestException("Pregunta inválida");
    }

    const existing = await prisma.userAnswer.findUnique({
      where: { userId_questionId: { userId, questionId } },
    });
    if (existing) {
      throw new ConflictException("Ya respondiste esta pregunta");
    }

    const chosen = question.answers.find((a) => a.id === answerId);
    if (!chosen) {
      throw new BadRequestException("Respuesta inválida");
    }
    const correctAnswer = question.answers.find((a) => a.isCorrect);
    const correct = chosen.id === correctAnswer?.id;
    const rewardPoints = correct ? question.rewardPoints ?? 0 : 0;

    await prisma.$transaction(async (tx) => {
      await tx.userAnswer.create({
        data: { userId, questionId, answerId, correct },
      });
      await tx.eventParticipation.upsert({
        where: { eventId_userId: { eventId, userId } },
        update: correct ? { score: { increment: rewardPoints } } : {},
        create: { eventId, userId, score: rewardPoints },
      });
      if (correct && rewardPoints > 0) {
        await this.rewards.grant(
          userId,
          { type: "POINTS", amount: rewardPoints, source: "EVENT", sourceRef: questionId },
          tx,
        );
      }
    });

    return {
      correct,
      correctAnswerId: correctAnswer?.id ?? null,
      rewardPoints,
    };
  }
}
