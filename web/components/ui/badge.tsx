import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        ok: "bg-ok-bg text-ok-fg",
        none: "bg-none-bg text-none-fg",
        info: "bg-info-bg text-info-fg",
        warn: "bg-warn-bg text-warn-fg",
        scope: "bg-scope-bg text-scope-fg",
        danger: "bg-danger-bg text-danger-fg",
        review: "bg-review-bg text-review-fg",
      },
    },
    defaultVariants: { tone: "none" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
