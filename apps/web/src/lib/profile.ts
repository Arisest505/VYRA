export interface CosmeticItem {
  id: string;
  code: string;
  name: string;
  type: string;
  imageUrl: string | null;
  animation: string | null;
  pricePoints: number | null;
  available: boolean;
  owned: boolean;
  equipped: boolean;
}

export interface LevelBorderInfo {
  id: string;
  name: string;
  imageUrl: string | null;
  color: string | null;
}

export interface ProfileData {
  username: string | null;
  name: string | null;
  image: string | null;
  level: number;
  xp: number;
  points: number;
  bio: string | null;
  title: string | null;
  vyraColor: string;
  levelBorder: LevelBorderInfo | null;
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
