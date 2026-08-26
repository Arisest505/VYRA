export interface LandingCard {
  name: string;
  code: string;
  rarityCode: string;
  rarityColor: string | null;
}

export interface LandingRarity {
  code: string;
  name: string;
  color: string | null;
}

export interface LandingCollection {
  code: string;
  name: string;
  description: string | null;
  cardCount: number;
}
