export interface RarityMeta {
  color: string;
  glow: string;
  animation: "none" | "shimmer" | "glow" | "prismatic";
  label: string;
}

export const RARITY_META: Record<string, RarityMeta> = {
  C: { color: "#94a3b8", glow: "rgba(148,163,184,0.45)", animation: "none", label: "Común" },
  PC: { color: "#34d399", glow: "rgba(52,211,153,0.5)", animation: "shimmer", label: "Común Premium" },
  R: { color: "#3b82f6", glow: "rgba(59,130,246,0.5)", animation: "shimmer", label: "Rara" },
  MR: { color: "#a855f7", glow: "rgba(168,85,247,0.55)", animation: "glow", label: "Mítica" },
  ER: { color: "#f97316", glow: "rgba(249,115,22,0.55)", animation: "glow", label: "Épica" },
  U: { color: "#fbbf24", glow: "rgba(251,191,36,0.6)", animation: "prismatic", label: "Ultra" },
};

export function rarityMeta(code: string): RarityMeta {
  return RARITY_META[code] ?? RARITY_META.C!;
}

export function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
