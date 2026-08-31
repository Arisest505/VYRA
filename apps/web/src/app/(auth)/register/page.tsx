import { apiGet } from "@/lib/api";
import type { CardsResponse } from "@/lib/catalog";
import RegisterForm from "@/components/auth/register-form";
import { AuthShell } from "@/components/auth/auth-shell";
import type { LandingCard } from "@/components/landing/types";

export default async function RegisterPage(): Promise<React.ReactElement> {
  const cardsRes = await apiGet<CardsResponse>("/catalog/cards?limit=6").catch(() => null);
  const cards: LandingCard[] = (cardsRes?.cards ?? []).map((c) => ({
    name: c.creature.name,
    code: c.code,
    rarityCode: c.rarity.code,
    rarityColor: c.rarity.color,
    imageUrl: c.imageUrl,
  }));
  // different card for register to feel distinct, and swap side via mode
  const card: LandingCard = cards[4] ?? cards[2] ?? cards[0] ?? { name: "Lumiel", code: "VYR-G01-011", rarityCode: "ER", rarityColor: "#f97316", imageUrl: null };

  return (
    <AuthShell mode="register" card={card}>
      <RegisterForm />
    </AuthShell>
  );
}
