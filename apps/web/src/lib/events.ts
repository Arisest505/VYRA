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
  difficulty: string;
  rewardPoints: number | null;
  answered: boolean;
  answeredCorrectly: boolean;
  answers: { id: string; text: string }[];
}

export interface EventDetail {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: string;
  bannerUrl: string | null;
  score: number;
  questions: EventQuestion[];
}
