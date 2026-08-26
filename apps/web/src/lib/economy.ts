export interface BalanceResponse {
  points: number;
}

export interface LedgerEntry {
  id: string;
  amount: number;
  type: string;
  source: string;
  balanceAfter: number;
  createdAt: string;
}

export interface LedgerResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  entries: LedgerEntry[];
}
