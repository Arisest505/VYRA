export interface AdminDashboard {
  users: number;
  orders: number;
  paidOrders: number;
  revenue: number;
  packOpenings: number;
  cards: number;
}

export interface AdminUser {
  id: string;
  email: string;
  username: string | null;
  role: string;
  status: string;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  status: string;
  totalAmount: string;
  currency: string;
  createdAt: string;
  user: { username: string | null; email: string };
}
