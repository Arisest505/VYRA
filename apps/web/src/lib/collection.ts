export interface CollectionSummary {
  username: string | null;
  level: number;
  points: number;
  uniqueCards: number;
  totalCards: number;
}

export interface CollectionProgress {
  global: { owned: number; total: number; percentage: number };
  collections: {
    code: string;
    name: string;
    owned: number;
    total: number;
    percentage: number;
    completed: boolean;
  }[];
}

export interface OwnedCard {
  cardCode: string;
  name: string;
  imageUrl: string | null;
  rarity: { code: string; name: string; color: string | null };
  variant: { code: string; name: string; artUrl: string | null };
  collection: { code: string; name: string };
  quantity: number;
}

export interface OwnedCardsResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  cards: OwnedCard[];
}
