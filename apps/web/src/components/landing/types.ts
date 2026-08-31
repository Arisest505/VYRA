export interface LandingCard {
  name: string;
  code: string;
  rarityCode: string;
  rarityColor: string | null;
  imageUrl?: string | null;
  variantCode?: string | null;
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
  bannerUrl?: string | null;
}

export interface LandingLoreChapter {
  id: string;
  code: string;
  title: string;
  content: string;
  coverUrl: string | null;
  order: number;
}
