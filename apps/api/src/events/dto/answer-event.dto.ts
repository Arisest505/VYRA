import { IsNotEmpty, IsString } from "class-validator";

export class AnswerEventDto {
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @IsString()
  @IsNotEmpty()
  answerId: string;
}
