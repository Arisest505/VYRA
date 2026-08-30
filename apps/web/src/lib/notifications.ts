export type NotificationKind =
  | "MESSAGE"
  | "EVENT"
  | "MISSION"
  | "DAILY_PACK"
  | "STREAK";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href: string | null;
  createdAt?: string;
}
