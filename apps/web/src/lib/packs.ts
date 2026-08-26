export interface PackSummary {
  id: string;
  code: string;
  name: string;
  description: string | null;
  priceAmount: string;
  priceCurrency: string;
  cardCount: number;
}

export interface DropCard {
  cardId: string;
  variantId: string;
  code: string;
  name: string;
  rarity: { code: string; name: string; color: string | null };
  variant: { code: string; name: string };
}
