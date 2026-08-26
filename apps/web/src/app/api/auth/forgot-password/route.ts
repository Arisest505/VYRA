import { NextResponse } from "next/server";
import { prisma } from "@vyra/database";
import { forgotPasswordSchema } from "@vyra/shared";
import { sendMail, appBaseUrl } from "@/lib/email";

export async function POST(req: Request): Promise<NextResponse> {
  const body = await req.json().catch(() => ({}));
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Email inválido." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // No revelamos si el email existe o no.
  if (user) {
    const token = crypto.randomUUID();
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.verificationToken.create({
      data: { identifier: email, token, expires },
    });

    const resetUrl = `${appBaseUrl()}/reset-password?token=${token}`;
    await sendMail({
      to: email,
      subject: "Restablece tu contraseña en VYRA",
      html: `<p>Para restablecer tu contraseña, haz clic:</p><p><a href="${resetUrl}">Restablecer contraseña</a></p>`,
    });
  }

  return NextResponse.json({ ok: true });
}
