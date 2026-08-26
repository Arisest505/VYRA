export interface AchievementItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  rewardPoints: number | null;
  earned: boolean;
  earnedAt: string | null;
}
