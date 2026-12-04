

import * as React from "react"
import { cn } from "../../lib/utils"

export type FilterTab = { value: string; label: string; count?: number }

// Segmented filter with counts, e.g. All 128 / Active 112 / At risk 9.
export function FilterTabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: FilterTab[]
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  const listRef = React.useRef<HTMLDivElement>(null)
  // On phones the row scrolls inside its own box; keep the chosen tab in view.
  React.useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    el?.scrollIntoView({ inline: "nearest", block: "nearest" })
  }, [value])
  return (
    <div
      ref={listRef}
      role="tablist"
      className={cn("inline-flex max-w-full items-center gap-0.5 rounded-lg bg-secondary p-0.5 max-md:overflow-x-auto max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden", className)}
    >
      {tabs.map((t) => {
        const on = t.value === value
        return (
          <button
            key={t.value}
            role="tab"
            aria-selected={on}
            type="button"
            onClick={() => onChange(t.value)}
            className={cn(
              "flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2.5 max-md:h-10 max-md:px-3 text-[0.8125rem] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
              on ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
            {t.count !== undefined ? <span className={cn("tnum text-xs", on ? "text-muted-foreground" : "opacity-70")}>{t.count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}
