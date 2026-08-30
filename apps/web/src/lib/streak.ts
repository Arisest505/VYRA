export interface StreakMilestone {
  days: number;
  type: string;
  amount: number;
  claimed: boolean;
  reachable: boolean;
}

export interface StreakGrant {
  days: number;
  type: string;
  amount: number;
  pack?: { id: string; name: string } | null;
}

export interface StreakStatus {
  streak: number;
  todayCheckedIn: boolean;
  pending: boolean;
  milestones: StreakMilestone[];
  granted?: StreakGrant[];
}
