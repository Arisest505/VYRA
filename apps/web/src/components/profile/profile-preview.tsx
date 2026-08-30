import { AvatarFrame } from "./avatar-frame";
import { AnimatedTitle } from "./animated-title";
import { CosmeticMedia } from "./cosmetic-media";
import { LevelBorderWrap } from "./level-border";

export interface ProfilePreviewData {
  username: string;
  avatar?: string | null;
  frame?: string | null;
  background?: string | null;
  titleText?: string | null;
  titleEffect?: string | null;
  points?: number;
  level?: number;
  levelBorder?: string | null;
  borderColor?: string | null;
}

export function ProfilePreview({
  data,
  compact = false,
}: {
  data: ProfilePreviewData;
  compact?: boolean;
}): React.ReactElement {
  const showStats = data.level != null || data.points != null;
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#0e1526] text-white ring-1 ring-white/10">
      <div className="relative h-20 w-full bg-[#16213b] sm:h-24">
        {data.background ? (
          <CosmeticMedia src={data.background} alt="Mini-banner" className="h-full w-full" />
        ) : (
          <div
            className="h-full w-full opacity-40"
            style={{
              background:
                "radial-gradient(80% 120% at 20% 0%, #0d9488 0%, transparent 60%), radial-gradient(80% 120% at 90% 0%, #8b5cf6 0%, transparent 60%)",
            }}
          />
        )}
      </div>

      <div className="relative px-4 pb-4">
        <div className="-mt-11 flex items-end gap-3">
          <AvatarFrame
            avatar={data.avatar}
            frame={data.frame}
            name={data.username}
            size={compact ? 80 : 112}
          />
          <div className="min-w-0 pb-1">
            <h3 className="truncate font-display text-lg font-bold">{data.username}</h3>
            {data.titleText && (
              <AnimatedTitle
                text={data.titleText}
                effect={data.titleEffect}
                className="mt-0.5 inline-block font-display text-xs font-semibold"
              />
            )}
          </div>
        </div>

        {showStats && (
          <div className="mt-3">
            {data.levelBorder ? (
              <LevelBorderWrap border={data.levelBorder}>
                <StatsBlock level={data.level} points={data.points} />
              </LevelBorderWrap>
            ) : (
              <div
                className="rounded-xl"
                style={
                  data.borderColor
                    ? { boxShadow: `0 0 0 2px ${data.borderColor}` }
                    : undefined
                }
              >
                <StatsBlock level={data.level} points={data.points} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatsBlock({
  level,
  points,
}: {
  level?: number;
  points?: number;
}): React.ReactElement {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl bg-white/5 px-4 py-2">
      {level != null && <span className="text-xs font-bold text-white">Nivel {level}</span>}
      {points != null && (
        <span className="text-xs font-semibold text-[#fcd34d]">
          {points.toLocaleString()} pts
        </span>
      )}
    </div>
  );
}
