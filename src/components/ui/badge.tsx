import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "../../lib/utils"

// Badges are soft, quiet and semantic: colour comes from tokens, never raw hex, so
// light, dark and any accent colour stay consistent.
const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/30 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/70",
        destructive: "bg-danger-soft text-danger ring-1 ring-inset ring-current/25",
        outline: "border-border bg-card text-foreground [a]:hover:bg-accent",
        ghost: "text-muted-foreground hover:bg-accent",
        link: "text-primary underline-offset-4 hover:underline",
        /* tones */
        neutral: "bg-secondary text-secondary-foreground ring-1 ring-inset ring-current/25",
        success: "bg-success-soft text-success ring-1 ring-inset ring-current/25",
        warning: "bg-warning-soft text-warning ring-1 ring-inset ring-current/25",
        danger: "bg-danger-soft text-danger ring-1 ring-inset ring-current/25",
        info: "bg-info-soft text-info ring-1 ring-inset ring-current/25",
        accent: "bg-primary-soft text-primary ring-1 ring-inset ring-current/25",
        /* names used by pages not yet rebuilt */
        active: "bg-success-soft text-success ring-1 ring-inset ring-current/25",
        paid: "bg-success-soft text-success ring-1 ring-inset ring-current/25",
        connected: "bg-success-soft text-success ring-1 ring-inset ring-current/25",
        inactive: "bg-secondary text-muted-foreground ring-1 ring-inset ring-current/25",
        disconnected: "bg-secondary text-muted-foreground ring-1 ring-inset ring-current/25",
        failed: "bg-danger-soft text-danger ring-1 ring-inset ring-current/25",
        due: "bg-warning-soft text-warning ring-1 ring-inset ring-current/25",
        overdue: "bg-warning-soft text-warning ring-1 ring-inset ring-current/25",
        pending: "bg-warning-soft text-warning ring-1 ring-inset ring-current/25",
        processing: "bg-info-soft text-info ring-1 ring-inset ring-current/25",
        basic: "bg-info-soft text-info ring-1 ring-inset ring-current/25",
        premium: "bg-warning-soft text-warning ring-1 ring-inset ring-current/25",
        elite: "bg-primary-soft text-primary ring-1 ring-inset ring-current/25",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
