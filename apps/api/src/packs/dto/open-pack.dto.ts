import { IsNotEmpty, IsString } from "class-validator";

export class OpenPackDto {
  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
