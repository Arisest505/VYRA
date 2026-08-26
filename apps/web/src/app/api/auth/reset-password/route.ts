import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@vyra/database";
import { resetPasswordSchema } from "@vyra/shared";

export async function POST(req: Request): Promise<NextResponse> {
  const body = await req.json().catch(() => ({}));
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const { token, password } = parsed.data;

  const record = await prisma.verificationToken.findUnique({ where: { token } });
  if (!record || record.expires < new Date()) {
    return NextResponse.json(
      { error: "Token inválido o expirado." },
      { status: 400 },
    );
  }

  const passwordHash = await hash(password, 12);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { email: record.identifier },
      data: { passwordHash },
    });
    await tx.verificationToken.delete({ where: { token } });
  });

  return NextResponse.json({ ok: true });
}
