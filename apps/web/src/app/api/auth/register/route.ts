import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@vyra/database";
import { registerSchema } from "@vyra/shared";
import { sendMail, appBaseUrl } from "@/lib/email";

export async function POST(req: Request): Promise<NextResponse> {
  const body = await req.json().catch(() => ({}));
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { email, username, password, name } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing) {
    if (!existing.passwordHash) {
      return NextResponse.json(
        { error: "Este email ya tiene una cuenta. Inicia sesión con Google." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "El email ya está registrado." },
      { status: 409 },
    );
  }

  const usernameTaken = await prisma.user.findUnique({ where: { username } });
  if (usernameTaken) {
    return NextResponse.json(
      { error: "El username ya está en uso." },
      { status: 409 },
    );
  }

  const passwordHash = await hash(password, 12);
  const token = crypto.randomUUID();
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.$transaction(async (tx) => {
    await tx.user.create({
      data: {
        email: normalizedEmail,
        username,
        passwordHash,
        name: name ?? username,
        profile: { create: {} },
      },
    });
    await tx.verificationToken.create({
      data: { identifier: normalizedEmail, token, expires },
    });
  });

  const verificationUrl = `${appBaseUrl()}/api/auth/verify-email?token=${token}`;
  await sendMail({
    to: normalizedEmail,
    subject: "Verifica tu cuenta en VYRA",
    html: `<p>Bienvenido a VYRA.</p><p><a href="${verificationUrl}">Verifica tu email aquí</a></p>`,
  });

  return NextResponse.json(
    {
      ok: true,
      ...(process.env.NODE_ENV === "development"
        ? { devVerificationUrl: verificationUrl }
        : {}),
    },
    { status: 201 },
  );
}
