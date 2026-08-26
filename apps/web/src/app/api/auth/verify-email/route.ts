import { NextResponse } from "next/server";
import { prisma } from "@vyra/database";

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_token", req.url),
    );
  }

  const record = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!record || record.expires < new Date()) {
    return NextResponse.redirect(new URL("/login?error=invalid_token", req.url));
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    });
    await tx.verificationToken.delete({ where: { token } });
  });

  return NextResponse.redirect(new URL("/login?verified=1", req.url));
}
