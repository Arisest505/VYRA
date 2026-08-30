export interface PackSummary {
  id: string;
  code: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  priceAmount: string;
  priceCurrency: string;
  cardCount: number;
  quantity: number;
  generationId: string | null;
  generation: { id: string; name: string } | null;
}

export interface DropCard {
  cardId: string;
  variantId: string;
  code: string;
  name: string;
  imageUrl: string | null;
  rarity: { code: string; name: string; color: string | null };
  variant: { code: string; name: string };
}
