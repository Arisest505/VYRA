import { cn } from "@/lib/utils";

export function CosmeticMedia({
  src,
  alt,
  className,
}: {
  src: string | null | undefined;
  alt?: string;
  className?: string;
}): React.ReactElement | null {
  if (!src) return null;
  const isVideo = src.startsWith("data:video") || /\.(mp4|webm)$/i.test(src);
  if (isVideo) {
    return (
      <video
        src={src}
        autoPlay
        loop
        muted
        playsInline
        className={cn("object-cover", className)}
      />
    );
  }
  return <img src={src} alt={alt} className={cn("object-cover", className)} />;
}
