import { IsIn, IsOptional, IsString } from "class-validator";

const ROLES = [
  "USER",
  "ADMIN",
  "SUPER_ADMIN",
  "MODERATOR",
  "EDITOR",
  "SUPPORT",
  "FINANCE",
];

const STATUSES = ["ACTIVE", "SUSPENDED", "BANNED", "DELETED"];

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsIn(ROLES)
  role?: string;

  @IsOptional()
  @IsString()
  @IsIn(STATUSES)
  status?: string;
}
