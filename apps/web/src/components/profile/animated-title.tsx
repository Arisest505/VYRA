import { cn } from "@/lib/utils";

const EFFECT_CLASS: Record<string, string> = {
  shine: "title-shine",
  rainbow: "title-rainbow",
  glow: "title-glow",
  fire: "title-fire",
  gradient: "title-gradient",
};

export function AnimatedTitle({
  text,
  effect,
  className,
}: {
  text: string;
  effect?: string | null;
  className?: string;
}): React.ReactElement {
  return (
    <span className={cn(EFFECT_CLASS[effect ?? ""], className)}>{text}</span>
  );
}
