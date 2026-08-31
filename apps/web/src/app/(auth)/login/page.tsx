import { apiGet } from "@/lib/api";
import type { CardsResponse } from "@/lib/catalog";
import LoginForm from "@/components/auth/login-form";
import { AuthShell } from "@/components/auth/auth-shell";
import type { LandingCard } from "@/components/landing/types";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<React.ReactElement> {
  const params = await searchParams;

  const cardsRes = await apiGet<CardsResponse>("/catalog/cards?limit=6").catch(() => null);
  const cards: LandingCard[] = (cardsRes?.cards ?? []).map((c) => ({
    name: c.creature.name,
    code: c.code,
    rarityCode: c.rarity.code,
    rarityColor: c.rarity.color,
    imageUrl: c.imageUrl,
  }));
  const card: LandingCard = cards[1] ?? cards[0] ?? { name: "Nexa", code: "VYR-G01-001", rarityCode: "MR", rarityColor: "#a855f7", imageUrl: null };

  return (
    <AuthShell mode="login" card={card}>
      <LoginForm messages={params} />
    </AuthShell>
  );
}
