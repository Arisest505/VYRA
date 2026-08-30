export interface EventSummary {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: string;
  bannerUrl: string | null;
  questionCount: number;
  score: number;
  completed: boolean;
}

export interface EventQuestion {
  id: string;
  code: string;
  prompt: string;
  type: string;
  imageUrl: string | null;
  difficulty: string;
  rewardPoints: number | null;
  maxAttempts: number;
  attemptsUsed: number;
  attemptsLeft: number;
  answeredCorrectly: boolean;
  completed: boolean;
  answers: { id: string; text: string }[];
}

export interface EventDetail {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: string;
  bannerUrl: string | null;
  rewards: { type?: string; amount?: number; refId?: string } | null;
  score: number;
  completed: boolean;
  questions: EventQuestion[];
}
