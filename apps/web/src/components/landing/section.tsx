import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
}: SectionProps): React.ReactElement {
  return (
    <section
      id={id}
      className={cn("relative mx-auto max-w-7xl px-6 py-24 md:py-32", className)}
    >
      <div className="mb-14 max-w-2xl">
        {eyebrow && (
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-3xl font-bold tracking-tight text-foreground dark:text-white md:text-5xl">
          {title}
        </h2>
        {description && (
          <p className="mt-4 text-base text-muted md:text-lg">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
