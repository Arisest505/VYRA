import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const from = process.env.EMAIL_FROM ?? "VYRA <onboarding@resend.dev>";

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!resend) {
    // eslint-disable-next-line no-console
    console.warn("[email] RESEND_API_KEY no configurado; se omite el envío.");
    return { ok: false, error: "RESEND_API_KEY no configurado" };
  }
  try {
    await resend.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    return { ok: true };
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("[email] error al enviar:", e);
    return { ok: false, error: e instanceof Error ? e.message : "unknown" };
  }
}

export function appBaseUrl(): string {
  return process.env.AUTH_URL ?? "http://localhost:3000";
}
