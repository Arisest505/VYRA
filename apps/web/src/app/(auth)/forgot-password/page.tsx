import { apiGet } from "@/lib/api";
import type { CardsResponse } from "@/lib/catalog";
import ForgotPasswordForm from "@/components/auth/forgot-password-form";
import { AuthShell } from "@/components/auth/auth-shell";
import type { LandingCard } from "@/components/landing/types";

export default async function ForgotPasswordPage(): Promise<React.ReactElement> {
  const cardsRes = await apiGet<CardsResponse>("/catalog/cards?limit=4").catch(() => null);
  const cards: LandingCard[] = (cardsRes?.cards ?? []).map((c) => ({
    name: c.creature.name,
    code: c.code,
    rarityCode: c.rarity.code,
    rarityColor: c.rarity.color,
    imageUrl: c.imageUrl,
  }));
  const card: LandingCard = cards[0] ?? { name: "Aquaril", code: "VYR-G01-007", rarityCode: "R", rarityColor: "#3b82f6", imageUrl: null };

  return (
    <AuthShell mode="login" card={card}>
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-black text-foreground">Recuperar contraseña</h2>
          <p className="mt-1 text-sm text-muted">Te enviaremos un enlace a tu email</p>
        </div>
        <ForgotPasswordForm />
      </div>
    </AuthShell>
  );
}
