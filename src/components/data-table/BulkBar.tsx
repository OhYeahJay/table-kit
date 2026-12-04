import type { ReactNode } from "react"
import { Button } from "../ui/button"

/** Shows above the table while rows are selected. Put action buttons in children. */
export function BulkBar({ count, onClear, children }: { count: number; onClear: () => void; children?: ReactNode }) {
  if (count === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-primary-soft px-4 py-2.5">
      <span className="text-sm font-medium tnum">{count} selected</span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {children}
        <Button variant="ghost" size="sm" onClick={onClear}>Clear selection</Button>
      </div>
    </div>
  )
}
