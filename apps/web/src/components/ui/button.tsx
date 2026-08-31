import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.96] hover:-translate-y-[1px] active:translate-y-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-br from-primary via-primary to-[#0f766e] text-primary-foreground shadow-[0_8px_24px_rgba(13,148,136,0.32),0_2px_8px_rgba(13,148,136,0.2)] hover:shadow-[0_12px_32px_rgba(13,148,136,0.4),0_4px_12px_rgba(13,148,136,0.25)] hover:from-primary hover:via-[#0f9b8f] hover:to-primary border border-primary/20",
        destructive:
          "bg-gradient-to-br from-red-500 via-red-500 to-red-600 text-white shadow-[0_8px_24px_rgba(239,68,68,0.32),0_2px_8px_rgba(239,68,68,0.2)] hover:shadow-[0_12px_32px_rgba(239,68,68,0.4),0_4px_12px_rgba(239,68,68,0.25)] hover:from-red-600 hover:via-red-500 hover:to-red-700 border border-red-500/20",
        mint: "bg-gradient-to-br from-accent via-accent to-[#6ee7d8] text-[#072a26] shadow-[0_8px_24px_rgba(130,233,222,0.45),0_2px_8px_rgba(130,233,222,0.3)] hover:shadow-[0_12px_32px_rgba(130,233,222,0.55),0_4px_12px_rgba(130,233,222,0.35)] hover:from-accent hover:via-[#82e9de] hover:to-accent border border-accent/30",
        outline:
          "border border-border bg-white/80 dark:bg-white/[0.06] dark:border-white/10 text-foreground dark:text-white backdrop-blur hover:bg-white dark:hover:bg-white/10 hover:border-primary/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:hover:border-white/20",
        ghost: "text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/10 dark:hover:text-white",
        secondary:
          "bg-surface-2 text-foreground border border-border hover:bg-surface hover:border-primary/20 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] dark:bg-white/[0.06] dark:border-white/10 dark:text-white dark:hover:bg-white/10",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10 p-0",
        "icon-sm": "h-8 w-8 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export { Button, buttonVariants };
