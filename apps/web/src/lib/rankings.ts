export interface RankingEntry {
  rank: number;
  username: string;
  value: number;
}

export interface Ranking {
  code: string;
  name: string;
  entries: RankingEntry[];
}
