import { apiGet } from "@/lib/api";
import type { CardsResponse } from "@/lib/catalog";
import ResetPasswordForm from "@/components/auth/reset-password-form";
import { AuthShell } from "@/components/auth/auth-shell";
import type { LandingCard } from "@/components/landing/types";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<React.ReactElement> {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  const cardsRes = await apiGet<CardsResponse>("/catalog/cards?limit=4").catch(() => null);
  const cards: LandingCard[] = (cardsRes?.cards ?? []).map((c) => ({
    name: c.creature.name,
    code: c.code,
    rarityCode: c.rarity.code,
    rarityColor: c.rarity.color,
    imageUrl: c.imageUrl,
  }));
  const card: LandingCard = cards[2] ?? { name: "Lumiel", code: "VYR-G01-011", rarityCode: "ER", rarityColor: "#f97316", imageUrl: null };

  if (!token) {
    return (
      <AuthShell mode="login" card={card}>
        <p className="text-center text-sm text-muted">Enlace de recuperación inválido.</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell mode="login" card={card}>
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-black text-foreground">Nueva contraseña</h2>
          <p className="mt-1 text-sm text-muted">Elige una contraseña segura</p>
        </div>
        <ResetPasswordForm token={token} />
      </div>
    </AuthShell>
  );
}
