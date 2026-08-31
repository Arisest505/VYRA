export const PUBLISH_STATUS = [
  "DRAFT",
  "REVIEW",
  "SCHEDULED",
  "ACTIVE",
  "COMPLETED",
  "ARCHIVED",
];

export const LORE_STATUS = ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"];

export const CARD_STATUS = ["DRAFT", "ACTIVE", "ARCHIVED"];

export const COLLECTION_TYPES = [
  "STANDARD",
  "SEASONAL",
  "EVENT",
  "PROMOTIONAL",
  "LIMITED",
  "SPECIAL",
  "SECRET",
];

export const REWARD_TYPES = ["PACK", "CARD", "COSMETIC", "TITLE", "MONEY"];

export const REWARD_TYPE_LABELS: Record<string, string> = {
  POINTS: "Puntos",
  PACK: "Sobres",
  CARD: "Carta",
  COSMETIC: "Cosmético",
  BADGE: "Insignia",
  TITLE: "Título",
  MONEY: "Dinero",
};

export const EVENT_TYPES = [
  "LORE_QUIZ",
  "COLLECTING",
  "TEMPORAL",
  "SPECIAL",
  "CHALLENGE",
  "COMMUNITY",
  "STREAK",
];

export const QUESTION_TYPES = ["CHOICE", "TEXT"];

export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];

export const COSMETIC_TYPES = ["AVATAR", "FRAME", "BACKGROUND", "TITLE", "ICON", "BADGE"];

export const TITLE_EFFECTS = ["none", "shine", "rainbow", "glow", "fire", "gradient"];

export const PACK_STATUS = ["DRAFT", "SCHEDULED", "ACTIVE", "ARCHIVED"];

export const CURRENCIES = ["USD", "PEN"];

export const MISSION_TYPES = [
  "OPEN_PACKS",
  "DISCOVER_CARDS",
  "VISIT_LORE",
  "COMPLETE_COLLECTION",
  "ANSWER_QUESTION",
  "LOGIN",
  "CUSTOM",
];

export const MISSION_STATUS = ["DRAFT", "REVIEW", "SCHEDULED", "ACTIVE", "COMPLETED", "ARCHIVED"];

export function toOptions(values: string[]): { value: string; label: string }[] {
  return values.map((v) => ({ value: v, label: v }));
}
