import { cn } from "../../lib/utils"

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "accent"
export type BadgeVariant = "soft" | "outline" | "plain"

const TINT: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  neutral: "bg-foreground/[0.07] text-muted-foreground",
  accent: "bg-primary-soft text-primary",
}
const DOT: Record<Tone, string> = {
  success: "bg-success", warning: "bg-warning", danger: "bg-danger",
  info: "bg-info", neutral: "bg-muted-foreground", accent: "bg-primary",
}

/**
 * A status chip. `soft` = tinted pill (default), `outline` = bordered pill with a coloured dot,
 * `plain` = coloured dot and plain text.
 */
export function StatusBadge({ label, tone = "neutral", dot = true, variant = "soft" }: { label: string; tone?: Tone; dot?: boolean; variant?: BadgeVariant }) {
  const shell =
    variant === "soft" ? cn("rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold", TINT[tone])
    : variant === "outline" ? "rounded-full border bg-card px-2 py-0.5 text-xs font-medium text-foreground"
    : "text-sm text-foreground"
  return (
    <span className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap", shell)}>
      {dot ? <span className={cn("size-1.5 rounded-full", DOT[tone])} aria-hidden /> : null}
      {label}
    </span>
  )
}
