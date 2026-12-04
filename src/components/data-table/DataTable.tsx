import { useMemo, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Skeleton } from "../ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { cn } from "../../lib/utils"

export type Column<T> = {
  id: string
  header: string
  cell: (row: T) => ReactNode
  /** Makes the header clickable. Return a string or number to sort by. */
  sortValue?: (row: T) => string | number
  align?: "left" | "right"
  /** Hide this column below the lg breakpoint. */
  hideOnMobile?: boolean
  className?: string
}

type SortState = { id: string; dir: "asc" | "desc" } | null

export type DataTableProps<T> = {
  columns: Column<T>[]
  rows: T[]
  getRowId: (row: T) => string
  loading?: boolean
  /** Shown when rows is empty and not loading. */
  empty?: ReactNode
  selectable?: boolean
  selected?: Set<string>
  onSelectedChange?: (next: Set<string>) => void
  /** Rendered in the last cell of each row, e.g. <RowMenu />. */
  rowActions?: (row: T) => ReactNode
  onRowClick?: (row: T) => void
  pageSizes?: number[]
  /** Change this to jump back to page 1, e.g. when a filter changes. */
  resetKey?: string
  defaultSort?: SortState
}

export function DataTable<T>({
  columns, rows, getRowId, loading, empty, selectable, selected = new Set(), onSelectedChange,
  rowActions, onRowClick, pageSizes = [10, 25, 50], resetKey = "", defaultSort = null,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState>(defaultSort)
  const [pageSize, setPageSize] = useState(pageSizes[0])
  const [pg, setPg] = useState({ key: resetKey, page: 0 })
  const page = pg.key === resetKey ? pg.page : 0

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.id === sort?.id)
    if (!sort || !col?.sortValue) return rows
    const get = col.sortValue
    const sign = sort.dir === "asc" ? 1 : -1
    return [...rows].sort((a, b) => {
      const x = get(a), y = get(b)
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sign
    })
  }, [rows, columns, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const current = Math.min(page, pageCount - 1)
  const pageRows = sorted.slice(current * pageSize, (current + 1) * pageSize)
  const onPage = pageRows.filter((r) => selected.has(getRowId(r))).length
  const allOnPage = pageRows.length > 0 && onPage === pageRows.length

  function toggleSort(id: string) {
    setSort((s) => (s?.id !== id ? { id, dir: "asc" } : s.dir === "asc" ? { id, dir: "desc" } : null))
  }
  function togglePage(on: boolean) {
    const next = new Set(selected)
    for (const r of pageRows) on ? next.add(getRowId(r)) : next.delete(getRowId(r))
    onSelectedChange?.(next)
  }
  function toggleRow(id: string, on: boolean) {
    const next = new Set(selected)
    on ? next.add(id) : next.delete(id)
    onSelectedChange?.(next)
  }
  const mob = (c: Column<T>) => (c.hideOnMobile ? "max-lg:hidden" : "")

  return (
    <div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {selectable ? (
                <TableHead className="w-10">
                  <Checkbox aria-label="Select all on this page" checked={allOnPage ? true : onPage > 0 ? "indeterminate" : false} onCheckedChange={(v) => togglePage(v === true)} />
                </TableHead>
              ) : null}
              {columns.map((c) => {
                const on = sort?.id === c.id
                const Icon = !on ? ArrowUpDown : sort!.dir === "asc" ? ArrowUp : ArrowDown
                return (
                  <TableHead key={c.id} className={cn(c.align === "right" && "text-right", mob(c), c.className)} aria-sort={on ? (sort!.dir === "asc" ? "ascending" : "descending") : "none"}>
                    {c.sortValue ? (
                      <button type="button" onClick={() => toggleSort(c.id)} className={cn("-mx-1 inline-flex items-center gap-1 rounded px-1 text-xs font-medium whitespace-nowrap hover:text-foreground", c.align === "right" && "flex-row-reverse")}>
                        {c.header}<Icon className={cn("size-3", !on && "opacity-50")} />
                      </button>
                    ) : c.header}
                  </TableHead>
                )
              })}
              {rowActions ? <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {selectable ? <TableCell><Skeleton className="size-4" /></TableCell> : null}
                    {columns.map((c) => <TableCell key={c.id} className={mob(c)}><Skeleton className="h-4 w-full max-w-32" /></TableCell>)}
                    {rowActions ? <TableCell><Skeleton className="size-6" /></TableCell> : null}
                  </TableRow>
                ))
              : pageRows.map((r) => {
                  const id = getRowId(r)
                  const isSel = selected.has(id)
                  return (
                    <TableRow key={id} data-state={isSel ? "selected" : undefined} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn(onRowClick && "cursor-pointer")}>
                      {selectable ? (
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox aria-label="Select row" checked={isSel} onCheckedChange={(v) => toggleRow(id, v === true)} />
                        </TableCell>
                      ) : null}
                      {columns.map((c) => <TableCell key={c.id} className={cn(c.align === "right" && "text-right", mob(c), c.className)}>{c.cell(r)}</TableCell>)}
                      {rowActions ? <TableCell onClick={(e) => e.stopPropagation()} className="text-right">{rowActions(r)}</TableCell> : null}
                    </TableRow>
                  )
                })}
          </TableBody>
        </Table>
      </div>
      {!loading && rows.length === 0 ? <div className="border-t">{empty}</div> : null}
      {!loading && rows.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
          <span className="tnum">{selected.size > 0 ? `${selected.size} selected · ` : ""}{current * pageSize + 1}–{Math.min(sorted.length, (current + 1) * pageSize)} of {sorted.length}</span>
          <div className="flex items-center gap-3">
            <span>Rows</span>
            <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setPg({ key: resetKey, page: 0 }) }}>
              <SelectTrigger size="sm" className="w-16"><SelectValue /></SelectTrigger>
              <SelectContent>{pageSizes.map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
            </Select>
            <span className="tnum">Page {current + 1} of {pageCount}</span>
            <Button variant="outline" size="icon" className="size-8" aria-label="Previous page" disabled={current === 0} onClick={() => setPg({ key: resetKey, page: current - 1 })}><ChevronLeft /></Button>
            <Button variant="outline" size="icon" className="size-8" aria-label="Next page" disabled={current >= pageCount - 1} onClick={() => setPg({ key: resetKey, page: current + 1 })}><ChevronRight /></Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
