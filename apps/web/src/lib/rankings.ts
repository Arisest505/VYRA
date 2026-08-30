export interface RankingProfile {
  userId: string;
  username: string;
  image: string | null;
  level: number;
  points: number;
  vyraColor: string;
  levelBorder: {
    id: string;
    name: string;
    color: string | null;
  } | null;
  equipment: {
    avatar: { name: string; imageUrl: string | null; animation: string | null } | null;
    frame: { name: string; imageUrl: string | null; animation: string | null } | null;
    background: { name: string; imageUrl: string | null; animation: string | null } | null;
    title: { name: string; imageUrl: string | null; animation: string | null } | null;
  };
}

export interface RankingCard {
  code: string;
  cardCode: string;
  name: string;
  imageUrl: string | null;
  variantCode: string;
  variantName: string;
  rarityCode: string;
  rarityName: string;
  rarityColor: string | null;
  rarityOrder: number;
  quantity: number;
  isSecret: boolean;
}

export interface RankingEntry {
  rank: number;
  value: number;
  profile: RankingProfile;
  cards?: RankingCard[];
}

export interface Ranking {
  code: string;
  name: string;
  entries: RankingEntry[];
}
