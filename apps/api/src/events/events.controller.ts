import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthenticatedUser } from "../common/types";
import { AnswerEventDto } from "./dto/answer-event.dto";
import { EventsService } from "./events.service";

@Controller("events")
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.eventsService.list(user.id);
  }

  @Get(":id")
  getEvent(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.eventsService.getEvent(user.id, id);
  }

  @Post(":id/answer")
  answer(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() body: AnswerEventDto,
  ) {
    return this.eventsService.answer(user.id, id, body.questionId, {
      answerId: body.answerId,
      text: body.text,
    });
  }
}
