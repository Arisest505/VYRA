export type RarityAnim = "none" | "shimmer" | "glow" | "prismatic" | "ember" | "cosmos" | "holo-foil";

export interface RarityMeta {
  color: string;
  glow: string;
  animation: RarityAnim;
  label: string;
  labelEn: string;
  border: "matte" | "foil" | "holo" | "cosmos" | "prismatic" | "gold";
  effect: string;
}

export const RARITY_META: Record<string, RarityMeta> = {
  C: {
    color: "#94a3b8",
    glow: "rgba(148,163,184,0.35)",
    animation: "none",
    label: "Común",
    labelEn: "Common",
    border: "matte",
    effect: "Matte — clean, no foil. The baseline collectible.",
  },
  PC: {
    color: "#34d399",
    glow: "rgba(52,211,153,0.45)",
    animation: "shimmer",
    label: "Común Premium",
    labelEn: "Premium",
    border: "foil",
    effect: "Foil sheen — subtle diagonal shimmer.",
  },
  R: {
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.5)",
    animation: "shimmer",
    label: "Rara",
    labelEn: "Rare",
    border: "holo",
    effect: "Holo dots — blue sparkle foil.",
  },
  MR: {
    color: "#a855f7",
    glow: "rgba(168,85,247,0.6)",
    animation: "cosmos",
    label: "Mítica",
    labelEn: "Mythic",
    border: "cosmos",
    effect: "Cosmos holo — swirling galaxy foil + pulse glow.",
  },
  ER: {
    color: "#f97316",
    glow: "rgba(249,115,22,0.6)",
    animation: "ember",
    label: "Épica",
    labelEn: "Epic",
    border: "holo",
    effect: "Ember foil — warm flickering ember particles.",
  },
  U: {
    color: "#fbbf24",
    glow: "rgba(251,191,36,0.65)",
    animation: "prismatic",
    label: "Ultra",
    labelEn: "Ultra",
    border: "prismatic",
    effect: "Prismatic rainbow — full spectrum foil + gold frame.",
  },
};

export interface VariantMeta {
  code: string;
  label: string;
  effect: string;
  holo: boolean;
  fullArt: boolean;
}

export const VARIANT_META: Record<string, VariantMeta> = {
  NORMAL: { code: "NORMAL", label: "Normal", effect: "Standard frame", holo: false, fullArt: false },
  HOLO: { code: "HOLO", label: "Holo", effect: "Holographic foil — rainbow center", holo: true, fullArt: false },
  FULL_ART: { code: "FULL_ART", label: "Full Art", effect: "Full-bleed art, minimal frame", holo: false, fullArt: true },
  SPECIAL_ART: { code: "SPECIAL_ART", label: "Special Art", effect: "Alternative art + textured border", holo: true, fullArt: true },
  ANIMATED: { code: "ANIMATED", label: "Animated", effect: "Animated gradient + particles", holo: true, fullArt: true },
};

export function variantMeta(code: string): VariantMeta {
  return VARIANT_META[code] ?? VARIANT_META.NORMAL!;
}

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
