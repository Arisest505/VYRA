"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Trophy, X } from "lucide-react";
import { AvatarFrame } from "@/components/profile/avatar-frame";
import { AnimatedTitle } from "@/components/profile/animated-title";
import { ProfilePreview, type ProfilePreviewData } from "@/components/profile/profile-preview";
import { CollectibleCard } from "@/components/card/collectible-card";
import type { Ranking, RankingEntry } from "@/lib/rankings";

export function RankingsView({ rankings }: { rankings: Ranking[] }): React.ReactElement {
  const [selected, setSelected] = useState<RankingEntry | null>(null);

  return (
    <>
      <div className="space-y-10">
        {rankings.map((ranking) => (
          <Leaderboard key={ranking.code} ranking={ranking} onView={setSelected} />
        ))}
      </div>

      {selected && <ProfileModal entry={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function Leaderboard({
  ranking,
  onView,
}: {
  ranking: Ranking;
  onView: (e: RankingEntry) => void;
}): React.ReactElement {
  return (
    <div className="rounded-3xl border border-border bg-surface p-6">
      <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-foreground">
        <Trophy className="h-5 w-5 text-primary" />
        {ranking.name}
      </h2>
      <ol className="space-y-2">
        {ranking.entries.map((e) => (
          <Entry key={e.rank} entry={e} showCards={ranking.code === "UNIQUE_CARDS"} onView={onView} />
        ))}
      </ol>
    </div>
  );
}

function Entry({
  entry,
  showCards,
  onView,
}: {
  entry: RankingEntry;
  showCards: boolean;
  onView: (e: RankingEntry) => void;
}): React.ReactElement {
  const p = entry.profile;
  const preview: ProfilePreviewData = {
    username: p.username,
    avatar: p.equipment.avatar?.imageUrl ?? p.image,
    frame: p.equipment.frame?.imageUrl,
    background: p.equipment.background?.imageUrl,
    titleText: p.equipment.title?.name ?? null,
    titleEffect: p.equipment.title?.animation ?? null,
    level: p.level,
    points: p.points,
    borderColor: p.vyraColor,
  };

  return (
    <li
      className={`group relative flex items-center gap-3 rounded-xl px-4 py-2.5 transition ${
        entry.rank === 1 ? "bg-primary/15" : entry.rank <= 3 ? "bg-foreground/5" : ""
      }`}
    >
      <span
        className={`w-6 shrink-0 text-center font-display font-bold ${
          entry.rank === 1 ? "text-[#d4af37]" : entry.rank <= 3 ? "text-primary" : "text-muted"
        }`}
      >
        {entry.rank}
      </span>

      <AvatarFrame
        avatar={p.equipment.avatar?.imageUrl ?? p.image}
        frame={p.equipment.frame?.imageUrl}
        name={p.username}
        size={40}
      />

      <div className="min-w-0 flex-1">
        <div className="truncate font-medium text-foreground">{p.username}</div>
        {p.equipment.title?.name && (
          <AnimatedTitle
            text={p.equipment.title.name}
            effect={p.equipment.title.animation}
            className="inline-block truncate font-display text-xs font-semibold"
          />
        )}
      </div>

      <span className="shrink-0 font-semibold text-muted">
        {entry.value.toLocaleString()}
        {showCards ? " cartas" : " pts"}
      </span>

      <button
        type="button"
        onClick={() => onView(entry)}
        className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary ring-1 ring-primary/30 transition hover:bg-primary/10"
      >
        <Eye className="h-3.5 w-3.5" />
        Ver
      </button>

      <div className="pointer-events-none absolute left-0 top-full z-50 w-72 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        <ProfilePreview data={preview} compact />
      </div>
    </li>
  );
}

function ProfileModal({
  entry,
  onClose,
}: {
  entry: RankingEntry;
  onClose: () => void;
}): React.ReactElement {
  const p = entry.profile;
  const preview: ProfilePreviewData = {
    username: p.username,
    avatar: p.equipment.avatar?.imageUrl ?? p.image,
    frame: p.equipment.frame?.imageUrl,
    background: p.equipment.background?.imageUrl,
    titleText: p.equipment.title?.name ?? null,
    titleEffect: p.equipment.title?.animation ?? null,
    level: p.level,
    points: p.points,
    borderColor: p.vyraColor,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#0b0e1a] p-6 ring-1 ring-white/10">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
          aria-label="Cerrar"
        >
          <X className="h-5 w-5" />
        </button>

        <ProfilePreview data={preview} />

        {entry.cards && entry.cards.length > 0 && (
          <div className="mt-6">
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-white/60">
              Cartas ({entry.cards.length})
            </h3>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {entry.cards.map((c) => (
                <div key={`${c.code}-${c.variantCode}`} className="relative">
                  <Link href={`/cards/${c.cardCode}?variant=${c.variantCode}`}>
                    <CollectibleCard
                      name={c.name}
                      code={c.code}
                      rarityCode={c.rarityCode}
                      color={c.rarityColor}
                      image={c.imageUrl}
                      reveal={false}
                    />
                  </Link>
                  {c.quantity > 1 && (
                    <span className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-black">
                      ×{c.quantity}
                    </span>
                  )}
                  {c.variantCode !== "NORMAL" && (
                    <span className="absolute left-1 top-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                      {c.variantName}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
