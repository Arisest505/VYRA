import { z } from "zod";

export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export const registerSchema = z.object({
  email: z.string().trim().email().max(254),
  username: z.string().trim().regex(USERNAME_REGEX, "username inválido"),
  password: z.string().min(8, "mínimo 8 caracteres").max(100),
  name: z.string().trim().min(1).max(60).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(100),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "mínimo 8 caracteres").max(100),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
