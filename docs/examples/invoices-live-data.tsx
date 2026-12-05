// A complete table fed by your own API: loading, error and empty states, status tabs with counts,
// search, row selection with a bulk bar, and a row menu. Replace fetchInvoices() with your own call.
import { useEffect, useMemo, useState } from "react"
import { Inbox, Trash2 } from "lucide-react"
import { BulkBar, DataTable, EmptyState, FilterTabs, Panel, RowMenu, StatusBadge, type Column, type Tone } from "../../src"
import { Button } from "../../src/components/ui/button"
import { Input } from "../../src/components/ui/input"

type Status = "paid" | "unpaid" | "past_due"
type Invoice = { id: string; number: string; customer: string; email: string; amountCents: number; status: Status }

const STATUS: Record<Status, { tone: Tone; label: string }> = {
  paid: { tone: "success", label: "Paid" },
  unpaid: { tone: "warning", label: "Unpaid" },
  past_due: { tone: "danger", label: "Past due" },
}
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

// 1. Your data source. This is the only part that talks to your backend.
async function fetchInvoices(): Promise<Invoice[]> {
  const res = await fetch("/api/invoices")
  if (!res.ok) throw new Error(`The server answered ${res.status}`)
  return (await res.json()) as Invoice[]
}

export function InvoicesTable() {
  const [rows, setRows] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState("all")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [attempt, setAttempt] = useState(0)

  // 2. Load once on mount, and again when "Try again" is pressed.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchInvoices()
      .then((data) => !cancelled && setRows(data))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : "Something went wrong"))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [attempt])

  // 3. Tabs with counts, then search, then the table gets only what is left.
  const counts = useMemo(() => ({ all: rows.length, paid: rows.filter((r) => r.status === "paid").length, unpaid: rows.filter((r) => r.status === "unpaid").length, past_due: rows.filter((r) => r.status === "past_due").length }), [rows])
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => (tab === "all" || r.status === tab) && (!q || `${r.number} ${r.customer} ${r.email}`.toLowerCase().includes(q)))
  }, [rows, tab, query])

  const remove = (ids: string[]) => {
    // Call your API here, then update local state when it succeeds.
    setRows((prev) => prev.filter((r) => !ids.includes(r.id)))
    setSelected(new Set())
  }

  const columns: Column<Invoice>[] = [
    { id: "number", header: "Invoice", sortValue: (r) => r.number, cell: (r) => <span className="font-mono text-xs">{r.number}</span> },
    { id: "customer", header: "Customer", sortValue: (r) => r.customer, hideOnMobile: true, cell: (r) => (<div><div className="font-medium">{r.customer}</div><div className="text-xs text-muted-foreground">{r.email}</div></div>) },
    { id: "amount", header: "Amount", align: "right", sortValue: (r) => r.amountCents, cell: (r) => <span className="tnum">{usd.format(r.amountCents / 100)}</span> },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge tone={STATUS[r.status].tone} label={STATUS[r.status].label} /> },
  ]

  if (error) {
    return (
      <Panel title="Invoices">
        <EmptyState icon={<Inbox />} title="Could not load invoices" description={error} action={<Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>} />
      </Panel>
    )
  }

  return (
    <Panel
      title="Invoices"
      description="Loaded from /api/invoices"
      flush
      action={<Input aria-label="Search invoices" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} className="w-56" />}
    >
      <div className="space-y-3 p-4">
        <FilterTabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "all", label: "All", count: counts.all },
            { value: "unpaid", label: "Unpaid", count: counts.unpaid },
            { value: "past_due", label: "Past due", count: counts.past_due },
            { value: "paid", label: "Paid", count: counts.paid },
          ]}
        />
        <BulkBar count={selected.size} onClear={() => setSelected(new Set())}>
          <Button variant="outline" size="sm" onClick={() => remove([...selected])}><Trash2 /> Delete</Button>
        </BulkBar>
      </div>
      <DataTable
        columns={columns}
        rows={visible}
        getRowId={(r) => r.id}
        loading={loading}
        resetKey={`${tab}|${query}`}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        rowActions={(r) => <RowMenu items={[{ label: "Delete", danger: true, separatorBefore: true, onSelect: () => remove([r.id]) }]} />}
        empty={<EmptyState icon={<Inbox />} title="No invoices match" description="Try another tab or search." />}
      />
    </Panel>
  )
}
