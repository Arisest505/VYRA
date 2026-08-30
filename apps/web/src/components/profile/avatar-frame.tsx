import { CosmeticMedia } from "./cosmetic-media";

export function AvatarFrame({
  avatar,
  frame,
  name,
  size = 184,
}: {
  avatar?: string | null;
  frame?: string | null;
  name?: string;
  size?: number;
}): React.ReactElement {
  const initial = (name ?? "?").charAt(0).toUpperCase();
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1b2838] to-[#0f172a]">
        {avatar ? (
          <CosmeticMedia src={avatar} alt={name} className="h-full w-full" />
        ) : (
          <span className="font-display font-black text-white/70" style={{ fontSize: size * 0.4 }}>
            {initial}
          </span>
        )}
      </div>
      {frame && (
        <div className="pointer-events-none absolute inset-0">
          <CosmeticMedia src={frame} alt="Marco" className="h-full w-full" />
        </div>
      )}
    </div>
  );
}
