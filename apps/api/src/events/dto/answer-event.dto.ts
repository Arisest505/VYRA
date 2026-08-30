import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class AnswerEventDto {
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @IsOptional()
  @IsString()
  answerId?: string;

  @IsOptional()
  @IsString()
  text?: string;
}
