export interface CosmeticItem {
  id: string;
  code: string;
  name: string;
  type: string;
  imageUrl: string | null;
  pricePoints: number | null;
  available: boolean;
  owned: boolean;
  equipped: boolean;
}

export interface ProfileData {
  username: string | null;
  name: string | null;
  image: string | null;
  level: number;
  points: number;
  bio: string | null;
  title: string | null;
  stats: {
    uniqueCards: number;
    totalCards: number;
    collectionsCompleted: number;
    collectionsTotal: number;
  };
  equipment: {
    avatar: CosmeticItem | null;
    frame: CosmeticItem | null;
    background: CosmeticItem | null;
    icon: CosmeticItem | null;
    badge: CosmeticItem | null;
    title: CosmeticItem | null;
  };
}
