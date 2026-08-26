export interface MissionItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: string;
  rewardPoints: number | null;
  target: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
}
