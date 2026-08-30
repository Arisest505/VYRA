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

export interface AdminLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  reference: string | null;
  ip: string | null;
  createdAt: string;
  admin: { username: string | null; email: string } | null;
}

export const ROLES = [
  "USER",
  "ADMIN",
  "SUPER_ADMIN",
  "MODERATOR",
  "EDITOR",
  "SUPPORT",
  "FINANCE",
] as const;

export const USER_STATUSES = [
  "ACTIVE",
  "SUSPENDED",
  "BANNED",
  "DELETED",
] as const;

export interface AdminStatBucket {
  label: string;
  value: number;
  color?: string | null;
}

export interface AdminStats {
  rarities: AdminStatBucket[];
  usersByRole: AdminStatBucket[];
  ordersByStatus: AdminStatBucket[];
  totalPoints: number;
  revenue: number;
  packOpenings: number;
}

export interface AdminMessage {
  id: string;
  title: string;
  body: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSetting {
  id: string;
  key: string;
  value: string;
  description: string | null;
}

export interface AdminRedemption {
  id: string;
  type: string;
  pointsCost: number;
  status: string;
  description: string | null;
  rewardId: string | null;
  data: Record<string, unknown> | null;
  requestedAt: string;
  user: { username: string | null; email: string };
}
