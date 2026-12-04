import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 touch-manipulation items-center justify-center gap-2 rounded-lg border border-transparent text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,filter] duration-100 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 hover:-translate-y-px hover:shadow-[0_0_0_3px_hsl(var(--primary)/0.20)] active:translate-y-0 active:shadow-none",
        outline:
          "border-input bg-transparent text-foreground hover:bg-accent aria-expanded:bg-accent",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/70 aria-expanded:bg-secondary/70",
        ghost:
          "text-muted-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        destructive:
          "bg-danger text-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18),inset_0_-2px_0_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.06)] hover:brightness-[0.93] focus-visible:ring-danger/30",
        "destructive-soft":
          "bg-danger-soft text-danger hover:bg-danger/15 focus-visible:ring-danger/30",
        success:
          "bg-success text-white shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18),inset_0_-2px_0_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.06)] hover:brightness-[0.93] focus-visible:ring-success/30",
        "success-soft":
          "bg-success-soft text-success hover:bg-success/15 focus-visible:ring-success/30",
        link: "h-auto p-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 max-md:h-11",
        xs: "h-7 max-md:h-9 gap-1.5 rounded-md px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 max-md:h-10 gap-1.5 px-3.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-11 max-md:h-12 px-[18px] text-base",
        icon: "size-10 max-md:size-11",
        "icon-xs": "size-7 max-md:size-9 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 max-md:size-10",
        "icon-lg": "size-11 max-md:size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
