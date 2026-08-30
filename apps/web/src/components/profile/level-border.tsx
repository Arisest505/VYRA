import { CosmeticMedia } from "./cosmetic-media";

export function LevelBorderWrap({
  border,
  children,
  className,
}: {
  border?: string | null;
  children: React.ReactNode;
  className?: string;
}): React.ReactElement {
  return (
    <div className={`relative ${className ?? ""}`}>
      {children}
      {border && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <CosmeticMedia src={border} alt="" className="h-full w-full" />
        </div>
      )}
    </div>
  );
}
