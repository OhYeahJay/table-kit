import * as React from "react"
import { cn } from "../../lib/utils"

// A bordered surface with an optional header. Use instead of ad-hoc cards.
export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
  flush,
  fill,
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  children?: React.ReactNode
  className?: string
  bodyClassName?: string
  /** No padding around the body (tables, lists that touch the edges). */
  flush?: boolean
  /** Stretch to the height of the grid row; the body grows to fill the card. */
  fill?: boolean
}) {
  return (
    <section className={cn("overflow-hidden rounded-xl bg-card shadow-card", fill && "flex h-full flex-col", className)}>
      {title || action ? (
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            {title ? <h2 className="text-base font-semibold tracking-tight">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
          </div>
          {action ? <div className="flex flex-wrap items-center gap-2 shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn(!flush && "p-5 sm:p-6", fill && "flex-1", bodyClassName)}>{children}</div>
    </section>
  )
}
