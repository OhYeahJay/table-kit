import { useMemo, useState, type ReactNode } from "react"
import { Archive, Ban, Boxes, Calendar, Check, Copy, Download, Eye, FileText, Filter, Footprints, Headphones, MapPin, MessageSquare, Package, Pencil, Plus, Search, Send, Shirt, Star, Trash2, UserRound, Watch } from "lucide-react"
import { BulkBar, ColumnsMenu, DataTable, EmptyState, FilterTabs, Panel, RowMenu, StatusBadge, type Column, type Tone } from "../src"
import { Button } from "../src/components/ui/button"
import { Input } from "../src/components/ui/input"
import { Label } from "../src/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../src/components/ui/dialog"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../src/components/ui/dropdown-menu"

const day = 86400000
const ago = (d: number) => new Date(Date.now() - d * day)
const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" })
type Notify = (m: string) => void

// ── Shared demo helpers ─────────────────────────────────────────────────────
function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
  a.download = name
  a.click()
}

/** A read-only detail dialog: a title and a list of label / value rows. */
function DetailModal({ title, description, rows, onClose, footer, children }: { title: string; description?: string; rows: [string, ReactNode][]; onClose: () => void; footer?: ReactNode; children?: ReactNode }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle>{description ? <DialogDescription>{description}</DialogDescription> : null}</DialogHeader>
        <dl className="grid gap-2.5 text-sm">{rows.map(([k, v]) => <div key={k} className="flex items-center justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
        {children}
        <DialogFooter>{footer}<Button variant="outline" onClick={onClose}>Close</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type Field = { key: string; label: string; type?: "text" | "number" | "textarea" }
/** A small form dialog. Mount it to open it; call onClose to dismiss. */
function FormModal({ title, description, fields, initial, submitLabel = "Save", onSubmit, onClose }: { title: string; description?: string; fields: Field[]; initial: Record<string, string>; submitLabel?: string; onSubmit: (v: Record<string, string>) => void; onClose: () => void }) {
  const [v, setV] = useState(initial)
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle>{description ? <DialogDescription>{description}</DialogDescription> : null}</DialogHeader>
        <div className="grid gap-3">
          {fields.map((f) => (
            <div key={f.key} className="grid gap-1.5">
              <Label htmlFor={"f-" + f.key}>{f.label}</Label>
              {f.type === "textarea"
                ? <textarea id={"f-" + f.key} rows={4} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} className="rounded-md border border-input bg-card px-2.5 py-2 text-sm outline-none focus-visible:border-foreground" />
                : <Input id={"f-" + f.key} inputMode={f.type === "number" ? "decimal" : undefined} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />}
            </div>
          ))}
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={() => onSubmit(v)}>{submitLabel}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** A "Filters" button with a checklist. */
function FilterMenu({ label = "Filters", groups }: { label?: string; groups: { title: string; items: { id: string; label: string; on: boolean; toggle: () => void }[] }[] }) {
  const active = groups.reduce((n, g) => n + g.items.filter((i) => i.on).length, 0)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline"><Filter /> {label}{active ? <span className="ml-1 rounded-full bg-primary px-1.5 text-[11px] text-primary-foreground">{active}</span> : null}</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        {groups.map((g, gi) => (
          <div key={g.title}>
            {gi > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuLabel>{g.title}</DropdownMenuLabel>
            {g.items.map((i) => <DropdownMenuCheckboxItem key={i.id} checked={i.on} onSelect={(e) => e.preventDefault()} onCheckedChange={i.toggle}>{i.label}</DropdownMenuCheckboxItem>)}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
const toggle = (s: Set<string>, id: string) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n }

// ── 1. Invoices ─────────────────────────────────────────────────────────────
type Invoice = { id: string; amount: number; number: string; email: string; subject: string; status: "draft" | "unpaid" | "past_due" | "paid"; updated: Date | null; created: Date }
const INV_TONE: Record<Invoice["status"], [Tone, string]> = { draft: ["neutral", "Draft"], unpaid: ["warning", "Unpaid"], past_due: ["danger", "Past due"], paid: ["success", "Paid"] }
const who = ["ava.stone", "liam.park", "noah.reed", "mia.cole", "zoe.lang", "ethan.fox", "ivy.moss", "leo.hart", "ruby.vale", "owen.pike", "nora.bay", "jack.lowe"]
const subj = ["Service payment batch", "Product purchase", "Consulting retainer", "Annual licence", "Hardware order"]
const st: Invoice["status"][] = ["unpaid", "past_due", "draft", "paid", "paid", "past_due", "draft", "paid", "unpaid", "paid", "paid", "past_due"]
const invoices0: Invoice[] = Array.from({ length: 24 }, (_, i) => ({
  id: "i" + i, amount: [4500, 50, 1000, 300, 400, 3250, 10, 150, 2550, 750, 980, 1200][i % 12],
  number: `INV${1000 + i * 37}-09-${String(i + 1).padStart(3, "0")}`, email: `${who[i % 12]}@example.com`, subject: subj[i % 5],
  status: st[i % 12], updated: i % 3 === 0 ? null : ago(i), created: ago(i + 1),
}))

function Invoices({ notify }: { notify: Notify }) {
  const [data, setData] = useState(invoices0)
  const [tab, setTab] = useState("all")
  const [q, setQ] = useState("")
  const [range, setRange] = useState("30")
  const [big, setBig] = useState(false)
  const [view, setView] = useState<Invoice | null>(null)
  const [adding, setAdding] = useState(false)
  const inRange = useMemo(() => data.filter((i) => i.created.getTime() >= Date.now() - Number(range) * day && (!big || i.amount > 1000)), [data, range, big])
  const counts = (s: string) => inRange.filter((i) => s === "all" || i.status === s).length
  const rows = useMemo(() => inRange.filter((i) => (tab === "all" || i.status === tab) && (!q || (i.email + i.number).toLowerCase().includes(q.toLowerCase()))), [inRange, tab, q])
  const cols: Column<Invoice>[] = [
    { id: "number", header: "Invoice number", sortValue: (r) => r.number, cell: (r) => <span className="font-mono text-xs">{r.number}</span> },
    { id: "amount", header: "Price", sortValue: (r) => r.amount, cell: (r) => <span className="tnum"><b className="font-semibold">{money(r.amount)}</b> <span className="text-xs text-muted-foreground">USD</span></span> },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge tone={INV_TONE[r.status][0]} label={INV_TONE[r.status][1]} /> },
    { id: "email", header: "Email", sortValue: (r) => r.email, cell: (r) => r.email, hideOnMobile: true },
    { id: "subject", header: "Subject", cell: (r) => <span className="text-muted-foreground">{r.subject}</span>, hideOnMobile: true },
    { id: "updated", header: "Last updated", sortValue: (r) => r.updated?.getTime() ?? 0, cell: (r) => <span className="text-muted-foreground">{r.updated ? fmt(r.updated) : "—"}</span>, hideOnMobile: true },
    { id: "created", header: "Created", sortValue: (r) => r.created.getTime(), cell: (r) => <span className="text-muted-foreground">{fmt(r.created)}</span> },
  ]
  const remind = (r: Invoice) => notify(r.status === "paid" ? `${r.number} is already paid` : r.status === "draft" ? `${r.number} is a draft: send it first` : `Reminder sent to ${r.email}`)
  return (
    <Panel flush>
      <div className="flex flex-wrap items-center gap-3 border-b p-3">
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="w-40"><Calendar className="size-4" /><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="7">Last 7 days</SelectItem><SelectItem value="14">Last 14 days</SelectItem><SelectItem value="30">Last 30 days</SelectItem></SelectContent>
        </Select>
        <FilterTabs value={tab} onChange={setTab} tabs={[{ value: "all", label: "All", count: counts("all") }, { value: "draft", label: "Draft", count: counts("draft") }, { value: "unpaid", label: "Outstanding", count: counts("unpaid") }, { value: "past_due", label: "Past due", count: counts("past_due") }, { value: "paid", label: "Paid", count: counts("paid") }]} />
        <div className="relative ml-auto w-56 max-sm:w-full"><Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-8" placeholder="Search invoices" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Button variant="outline" onClick={() => { downloadCsv("invoices.csv", [["Invoice", "Price", "Status", "Email", "Subject"], ...rows.map((r) => [r.number, r.amount, r.status, r.email, r.subject])]); notify(`Exported ${rows.length} invoices`) }}><Download /> Export</Button>
        <FilterMenu label="Filter" groups={[{ title: "Amount", items: [{ id: "big", label: "Over $1,000", on: big, toggle: () => setBig(!big) }] }]} />
        <Button onClick={() => setAdding(true)}><Plus /> Add invoice</Button>
      </div>
      <DataTable columns={cols} rows={rows} getRowId={(r) => r.id} resetKey={tab + q + range + big} defaultSort={{ id: "created", dir: "desc" }}
        onRowClick={setView}
        rowActions={(r) => <RowMenu items={[
          { label: "View", icon: <Eye />, onSelect: () => setView(r) },
          { label: "Send reminder", icon: <Send />, onSelect: () => remind(r) },
          { label: "Duplicate", icon: <Copy />, onSelect: () => { setData((d) => [{ ...r, id: r.id + "c" + d.length, number: r.number + "-COPY", status: "draft", created: new Date(), updated: null }, ...d]); notify("Duplicated as draft") } },
          { label: "Delete", icon: <Trash2 />, onSelect: () => { setData((d) => d.filter((x) => x.id !== r.id)); notify(`Deleted ${r.number}`) }, danger: true, separatorBefore: true },
        ]} />}
        empty={<EmptyState icon={<FileText />} title="No invoices match" description="Try another tab, date range or search." />} />
      {view ? <DetailModal title={view.number} description={view.subject} onClose={() => setView(null)} rows={[["Customer", view.email], ["Price", money(view.amount) + " USD"], ["Status", <StatusBadge key="s" tone={INV_TONE[view.status][0]} label={INV_TONE[view.status][1]} />], ["Created", fmt(view.created)]]}
        footer={<Button onClick={() => { remind(view); setView(null) }}><Send /> Send reminder</Button>} /> : null}
      {adding ? <FormModal title="Add invoice" description="Creates a draft." fields={[{ key: "email", label: "Customer email" }, { key: "subject", label: "Subject" }, { key: "price", label: "Price (USD)", type: "number" }]} initial={{ email: "", subject: "", price: "" }} submitLabel="Create draft" onClose={() => setAdding(false)}
        onSubmit={(v) => { setData((d) => [{ id: "n" + d.length, number: `INV${2000 + d.length}-12-${String(d.length + 1).padStart(3, "0")}`, email: v.email || "new@example.com", subject: v.subject || "New invoice", amount: Number(v.price) || 0, status: "draft", created: new Date(), updated: null }, ...d]); setAdding(false); notify("Draft invoice created") }} /> : null}
    </Panel>
  )
}

// ── 2. Products (column picker) ─────────────────────────────────────────────
type Product = { id: string; name: string; sku: string; category: string; price: number; stock: number; rating: number; icon: ReactNode; tint: string }
const products0: Product[] = [
  { id: "p0", name: "Heavyweight Pullover Hoodie", sku: "HDX-4821", category: "Hoodies", price: 64.9, stock: 12, rating: 4.8, icon: <Shirt />, tint: "from-slate-300 to-slate-500" },
  { id: "p1", name: "Classic Crew Neck T-Shirt", sku: "TSH-1174", category: "T-Shirts", price: 24.5, stock: 34, rating: 4.6, icon: <Shirt />, tint: "from-zinc-700 to-zinc-900" },
  { id: "p2", name: "Tapered Fleece Joggers", sku: "PNT-3308", category: "Pants", price: 49.9, stock: 0, rating: 4.4, icon: <Package />, tint: "from-stone-400 to-stone-600" },
  { id: "p3", name: "Six-Panel Baseball Cap", sku: "ACC-2296", category: "Accessories", price: 19.99, stock: 48, rating: 4.7, icon: <Watch />, tint: "from-rose-500 to-red-700" },
  { id: "p4", name: "Studio Wireless Headphones", sku: "AUD-1042", category: "Audio", price: 129, stock: 21, rating: 4.9, icon: <Headphones />, tint: "from-indigo-400 to-indigo-700" },
  { id: "p5", name: "Everyday Running Shoe", sku: "SHO-7710", category: "Footwear", price: 89, stock: 7, rating: 4.5, icon: <Footprints />, tint: "from-emerald-400 to-emerald-700" },
]
function Thumb({ tint, children }: { tint: string; children: ReactNode }) {
  return <span className={`grid size-10 shrink-0 place-items-center rounded-md bg-gradient-to-br text-white/90 [&_svg]:size-5 ${tint}`}>{children}</span>
}
function Products({ notify }: { notify: Notify }) {
  const [data, setData] = useState(products0)
  const [editing, setEditing] = useState<Product | null>(null)
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [cats, setCats] = useState<Set<string>>(new Set())
  const all: Column<Product>[] = [
    { id: "product", header: "Product", sortValue: (r) => r.name, cell: (r) => <div className="flex items-center gap-3"><Thumb tint={r.tint}>{r.icon}</Thumb><div><p className="text-sm font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.sku}</p></div></div> },
    { id: "category", header: "Category", sortValue: (r) => r.category, cell: (r) => <span className="text-muted-foreground">{r.category}</span> },
    { id: "price", header: "Price", sortValue: (r) => r.price, cell: (r) => <span className="tnum font-medium">{money(r.price)}</span> },
    { id: "stock", header: "Stock", sortValue: (r) => r.stock, cell: (r) => <span className={r.stock === 0 ? "tnum text-muted-foreground" : "tnum"}>{r.stock}</span> },
    { id: "rating", header: "Rating", sortValue: (r) => r.rating, cell: (r) => <span className="inline-flex items-center gap-1.5 tnum"><Star className="size-3.5 fill-warning text-warning" />{r.rating}</span> },
    { id: "status", header: "Status", sortValue: (r) => r.stock, cell: (r) => r.stock === 0 ? <StatusBadge variant="outline" tone="warning" label="Out of stock" /> : <StatusBadge variant="outline" tone="success" label="Active" /> },
  ]
  const [vis, setVis] = useState<Set<string>>(new Set(all.map((c) => c.id)))
  const categories = [...new Set(products0.map((p) => p.category))]
  const rows = data.filter((p) => cats.size === 0 || cats.has(p.category))
  return (
    <Panel flush>
      <div className="flex items-center justify-between gap-3 border-b p-3">
        <FilterMenu groups={[{ title: "Category", items: categories.map((c) => ({ id: c, label: c, on: cats.has(c), toggle: () => setCats(toggle(cats, c)) })) }]} />
        <ColumnsMenu columns={all} visible={vis} onChange={setVis} />
      </div>
      <DataTable columns={all.filter((c) => vis.has(c.id))} rows={rows} getRowId={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} resetKey={[...cats].join()} pageSizes={[6, 25]}
        rowActions={(r) => <RowMenu items={[{ label: "Edit", icon: <Pencil />, onSelect: () => setEditing(r) }, { label: "Archive", icon: <Archive />, onSelect: () => { setData((d) => d.filter((p) => p.id !== r.id)); notify(`Archived ${r.name}`) } }]} />} />
      {editing ? <FormModal title="Edit product" description={editing.sku} fields={[{ key: "name", label: "Name" }, { key: "price", label: "Price (USD)", type: "number" }, { key: "stock", label: "Stock", type: "number" }]} initial={{ name: editing.name, price: String(editing.price), stock: String(editing.stock) }} submitLabel="Save changes" onClose={() => setEditing(null)}
        onSubmit={(v) => { setData((d) => d.map((p) => (p.id === editing.id ? { ...p, name: v.name, price: Number(v.price) || 0, stock: Number(v.stock) || 0 } : p))); setEditing(null); notify("Product updated") }} /> : null}
    </Panel>
  )
}

// ── 3. Projects (progress bars) ─────────────────────────────────────────────
type Project = { id: string; code: string; name: string; client: string; status: "Active" | "Completed" | "On hold"; start: Date; end: Date; budget: number; progress: number }
const projects0: Project[] = ([
  ["Website Redesign", "Acme Inc.", "Active", 12500, 42], ["Mobile App Development", "TechCorp", "Active", 35000, 36], ["Brand Identity", "GreenLife", "Completed", 8500, 100],
  ["E-commerce Platform", "Fashion Hub", "Active", 42000, 44], ["SEO Optimization", "Local Bistro", "On hold", 4500, 27], ["Analytics Dashboard", "Northwind", "Active", 18200, 61],
] as const).map(([name, client, status, budget, progress], i) => ({ id: "j" + i, code: `PRJ-${String(i + 1).padStart(3, "0")}`, name, client, status, budget, progress, start: ago(80 - i * 9), end: new Date(Date.now() + (40 + i * 20) * day) }))
const PRJ_TONE: Record<Project["status"], Tone> = { Active: "success", Completed: "info", "On hold": "warning" }
function Projects({ notify }: { notify: Notify }) {
  const [data, setData] = useState(projects0)
  const [q, setQ] = useState("")
  const [sel, setSel] = useState<Set<string>>(new Set())
  const [statuses, setStatuses] = useState<Set<string>>(new Set())
  const [view, setView] = useState<Project | null>(null)
  const rows = data.filter((p) => (!q || (p.name + p.client + p.code).toLowerCase().includes(q.toLowerCase())) && (statuses.size === 0 || statuses.has(p.status)))
  const cols: Column<Project>[] = [
    { id: "code", header: "ID", cell: (r) => <span className="text-muted-foreground">{r.code}</span> },
    { id: "name", header: "Project name", sortValue: (r) => r.name, cell: (r) => <span className="font-medium">{r.name}</span> },
    { id: "client", header: "Client", cell: (r) => <span className="text-muted-foreground">{r.client}</span>, hideOnMobile: true },
    { id: "status", header: "Status", cell: (r) => <StatusBadge variant="outline" tone={PRJ_TONE[r.status]} label={r.status} /> },
    { id: "start", header: "Start date", cell: (r) => <span className="text-muted-foreground">{fmt(r.start)}</span>, hideOnMobile: true },
    { id: "end", header: "End date", cell: (r) => <span className="text-muted-foreground">{fmt(r.end)}</span>, hideOnMobile: true },
    { id: "budget", header: "Budget", sortValue: (r) => r.budget, cell: (r) => <span className="tnum font-medium">{money(r.budget)}</span> },
    { id: "progress", header: "Progress", sortValue: (r) => r.progress, className: "min-w-40", cell: (r) => <div className="flex items-center gap-3"><div className="h-1.5 flex-1 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-foreground" style={{ width: `${r.progress}%` }} /></div><span className="tnum w-9 text-right text-xs text-muted-foreground">{r.progress}%</span></div> },
  ]
  return (
    <div className="space-y-3">
      <BulkBar count={sel.size} onClear={() => setSel(new Set())}>
        <Button variant="outline" size="sm" onClick={() => { downloadCsv("projects.csv", [["ID", "Name", "Client", "Status", "Budget"], ...data.filter((p) => sel.has(p.id)).map((p) => [p.code, p.name, p.client, p.status, p.budget])]); notify(`Exported ${sel.size} projects`) }}><Download /> Export</Button>
        <Button variant="outline" size="sm" onClick={() => { setData((d) => d.map((p) => (sel.has(p.id) ? { ...p, status: "On hold" } : p))); notify(`${sel.size} projects put on hold`); setSel(new Set()) }}>Put on hold</Button>
      </BulkBar>
      <Panel flush>
        <div className="flex items-center gap-3 border-b p-3"><div className="relative w-56"><Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-8" placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <FilterMenu groups={[{ title: "Status", items: (["Active", "Completed", "On hold"] as const).map((s) => ({ id: s, label: s, on: statuses.has(s), toggle: () => setStatuses(toggle(statuses, s)) })) }]} /></div>
        <DataTable columns={cols} rows={rows} getRowId={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} resetKey={q + [...statuses].join()} pageSizes={[6, 25]} onRowClick={setView}
          rowActions={(r) => <RowMenu items={[{ label: "View", icon: <Eye />, onSelect: () => setView(r) }, { label: "Mark completed", icon: <Check />, onSelect: () => { setData((d) => d.map((p) => (p.id === r.id ? { ...p, status: "Completed", progress: 100 } : p))); notify(`${r.name} marked completed`) } }]} />} />
      </Panel>
      {view ? <DetailModal title={view.name} description={`${view.code} · ${view.client}`} onClose={() => setView(null)} rows={[["Status", <StatusBadge key="s" variant="outline" tone={PRJ_TONE[view.status]} label={view.status} />], ["Budget", money(view.budget)], ["Start", fmt(view.start)], ["End", fmt(view.end)], ["Progress", `${view.progress}%`]]} /> : null}
    </div>
  )
}

// ── 4. Shipments (tabs + route) ─────────────────────────────────────────────
type Ship = { id: string; code: string; client: string; from: string; to: string; truck: string; driver: string; service: string; pkgs: number; kg: number; eta: string; late: number; status: "Exception" | "In transit" | "Out for delivery" | "Scheduled" | "Delivered" }
const SHIP_TONE: Record<Ship["status"], Tone> = { Exception: "warning", "In transit": "neutral", "Out for delivery": "accent", Scheduled: "info", Delivered: "success" }
const ships: Ship[] = ([
  ["Northwind Grocers", "Red Hook DC", "Flushing", "TRK-208", "Ethan Brooks", "Same day", 39, 2140, "11:35", 25, "Exception"],
  ["Harbor Home Goods", "Port Newark", "Staten Island", "TRK-417", "Ava Kim", "Freight", 40, 11800, "10:48", 0, "In transit"],
  ["Urban Pharmacy Co.", "Secaucus Hub", "Upper West Side", "VAN-014", "Maya Chen", "Same day", 18, 410, "10:28", 0, "Out for delivery"],
  ["Bridge Books", "Jersey City", "Brooklyn Heights", "VAN-022", "Noah Diaz", "Next day", 64, 820, "14:10", 0, "Scheduled"],
  ["Fresh Table", "Hunts Point", "Midtown", "TRK-119", "Liam Ortiz", "Same day", 22, 1500, "09:15", 0, "Delivered"],
  ["Loft Furniture", "Elizabeth DC", "Astoria", "TRK-330", "Zoe Patel", "Freight", 12, 6400, "13:40", 40, "Exception"],
  ["Pixel Electronics", "Newark Air", "Long Island City", "VAN-031", "Ivy Moss", "Express", 30, 350, "12:05", 0, "In transit"],
  ["Green Pharmacy", "Secaucus Hub", "Harlem", "VAN-009", "Owen Pike", "Same day", 15, 260, "11:00", 0, "Delivered"],
] as const).map(([client, from, to, truck, driver, service, pkgs, kg, eta, late, status], i) => ({ id: "h" + i, code: `SHP-2026-${String(847 + i).padStart(5, "0")}`, client, from, to, truck, driver, service, pkgs, kg, eta, late, status }))
const STEPS = ["Picked up", "Left origin hub", "In transit", "Out for delivery", "Delivered"]
const stepIndex: Record<Ship["status"], number> = { Scheduled: -1, "In transit": 2, Exception: 2, "Out for delivery": 3, Delivered: 4 }
function Shipments({ notify }: { notify: Notify }) {
  const [tab, setTab] = useState("all")
  const [q, setQ] = useState("")
  const [track, setTrack] = useState<Ship | null>(null)
  const [contact, setContact] = useState<Ship | null>(null)
  const rows = ships.filter((s) => (tab === "all" || s.status === tab) && (!q || (s.code + s.client + s.to).toLowerCase().includes(q.toLowerCase())))
  const n = (s: string) => ships.filter((x) => s === "all" || x.status === s).length
  const cols: Column<Ship>[] = [
    { id: "code", header: "Shipment", sortValue: (r) => r.code, cell: (r) => <div><p className="text-sm font-medium">{r.code}</p><p className="text-xs text-muted-foreground">{r.client}</p></div> },
    { id: "route", header: "Route", hideOnMobile: true, cell: (r) => <span>{r.from} <span className="text-muted-foreground">to</span> {r.to}</span> },
    { id: "truck", header: "Vehicle", hideOnMobile: true, cell: (r) => <div><p className="text-sm font-semibold">{r.truck}</p><p className="text-xs text-muted-foreground">{r.driver}</p></div> },
    { id: "service", header: "Service", hideOnMobile: true, cell: (r) => r.service },
    { id: "pkgs", header: "Packages / weight", cell: (r) => <span className="tnum">{r.pkgs} <span className="text-muted-foreground">· {r.kg.toLocaleString("en-US")} kg</span></span> },
    { id: "eta", header: "ETA", sortValue: (r) => r.eta, cell: (r) => <div><p className="tnum text-sm font-medium">{r.eta}</p>{r.late ? <p className="text-xs text-warning">+{r.late} min</p> : null}</div> },
    { id: "status", header: "Status", cell: (r) => <StatusBadge variant="plain" tone={SHIP_TONE[r.status]} label={r.status} /> },
  ]
  return (
    <Panel flush>
      <div className="flex flex-wrap items-center gap-3 border-b p-3">
        <FilterTabs value={tab} onChange={setTab} tabs={[{ value: "all", label: "All", count: n("all") }, ...(["In transit", "Out for delivery", "Exception", "Scheduled", "Delivered"] as const).map((s) => ({ value: s, label: s, count: n(s) }))]} />
        <div className="relative ml-auto w-60 max-sm:w-full"><Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-8" placeholder="Search ID, client or area" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <DataTable columns={cols} rows={rows} getRowId={(r) => r.id} resetKey={tab + q} pageSizes={[6, 25]} onRowClick={setTrack}
        rowActions={(r) => <RowMenu items={[{ label: "Track", icon: <MapPin />, onSelect: () => setTrack(r) }, { label: "Contact driver", icon: <MessageSquare />, onSelect: () => setContact(r) }]} />} />
      {track ? (
        <DetailModal title={track.code} description={`${track.from} to ${track.to}`} onClose={() => setTrack(null)} rows={[["Status", <StatusBadge key="s" variant="plain" tone={SHIP_TONE[track.status]} label={track.status} />], ["Vehicle", `${track.truck} · ${track.driver}`], ["ETA", track.eta + (track.late ? ` (+${track.late} min)` : "")]]}
          footer={<Button onClick={() => { setContact(track); setTrack(null) }}><MessageSquare /> Contact driver</Button>}>
          <ol className="grid gap-2 border-t pt-3 text-sm">
            {STEPS.map((s, i) => <li key={s} className={`flex items-center gap-2 ${i <= stepIndex[track.status] ? "" : "text-muted-foreground"}`}><span className={`size-2 rounded-full ${i <= stepIndex[track.status] ? "bg-success" : "bg-muted-foreground/40"}`} />{s}{track.status === "Exception" && i === 2 ? <span className="text-xs text-warning">delayed</span> : null}</li>)}
          </ol>
        </DetailModal>
      ) : null}
      {contact ? <FormModal title={`Message ${contact.driver}`} description={`${contact.truck} · ${contact.code}`} fields={[{ key: "msg", label: "Message", type: "textarea" }]} initial={{ msg: `Hi ${contact.driver.split(" ")[0]}, can you confirm the ETA for ${contact.code}?` }} submitLabel="Send message" onClose={() => setContact(null)}
        onSubmit={() => { setContact(null); notify(`Message sent to ${contact.driver}`) }} /> : null}
    </Panel>
  )
}

// ── 5. Inventory ────────────────────────────────────────────────────────────
type Item = { id: string; sku: string; name: string; category: string; stock: number; reorder: number; price: number }
const items0: Item[] = ([
  ["Trail Backpack 30L", "Bags", 142, 40, 89], ["Insulated Bottle", "Drinkware", 18, 30, 29], ["Merino Base Layer", "Apparel", 0, 25, 74], ["Camp Stove", "Cooking", 64, 20, 119],
  ["Head Lamp", "Lighting", 9, 15, 39], ["Down Jacket", "Apparel", 33, 20, 229], ["Water Filter", "Gear", 207, 50, 45], ["Tent 2P", "Shelter", 12, 10, 349],
  ["Trekking Poles", "Gear", 0, 15, 99], ["Sleeping Bag", "Shelter", 51, 20, 189], ["Dry Sack 10L", "Bags", 310, 60, 19], ["Rain Shell", "Apparel", 27, 25, 159],
] as const).map(([name, category, stock, reorder, price], i) => ({ id: "s" + i, sku: `SKU-${2000 + i * 13}`, name, category, stock, reorder, price }))
const stockOf = (r: Item): [Tone, string] => (r.stock === 0 ? ["danger", "Out of stock"] : r.stock <= r.reorder ? ["warning", "Low stock"] : ["success", "In stock"])

function Inventory({ notify }: { notify: Notify }) {
  const [data, setData] = useState(items0)
  const [sel, setSel] = useState<Set<string>>(new Set(["s1", "s2"]))
  const [tab, setTab] = useState("all")
  const [editing, setEditing] = useState<Item | null>(null)
  const [adjusting, setAdjusting] = useState(false)
  const [adding, setAdding] = useState(false)
  const rows = data.filter((r) => tab === "all" || stockOf(r)[1] === { low: "Low stock", out: "Out of stock" }[tab])
  const cols: Column<Item>[] = [
    { id: "name", header: "Product", sortValue: (r) => r.name, cell: (r) => <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-md bg-secondary text-muted-foreground"><Boxes className="size-4" /></span><div><p className="text-sm font-medium">{r.name}</p><p className="font-mono text-xs text-muted-foreground">{r.sku}</p></div></div> },
    { id: "category", header: "Category", sortValue: (r) => r.category, cell: (r) => r.category, hideOnMobile: true },
    { id: "status", header: "Status", sortValue: (r) => r.stock, cell: (r) => <StatusBadge tone={stockOf(r)[0]} label={stockOf(r)[1]} /> },
    { id: "stock", header: "On hand", align: "right", sortValue: (r) => r.stock, cell: (r) => <div className="ml-auto flex w-32 items-center justify-end gap-2"><div className="h-1.5 w-16 rounded-full bg-muted"><div className={`h-1.5 rounded-full ${r.stock === 0 ? "bg-danger" : r.stock <= r.reorder ? "bg-warning" : "bg-success"}`} style={{ width: `${Math.min(100, (r.stock / (r.reorder * 3)) * 100)}%` }} /></div><span className="tnum w-8 text-right">{r.stock}</span></div> },
    { id: "price", header: "Price", align: "right", sortValue: (r) => r.price, cell: (r) => <span className="tnum">{money(r.price)}</span> },
    { id: "value", header: "Stock value", align: "right", sortValue: (r) => r.price * r.stock, cell: (r) => <span className="tnum text-muted-foreground">{money(r.price * r.stock)}</span>, hideOnMobile: true },
  ]
  const archive = (ids: Set<string>) => { setData((d) => d.filter((r) => !ids.has(r.id))); setSel(new Set()); notify(`Archived ${ids.size} product${ids.size > 1 ? "s" : ""}`) }
  return (
    <div className="space-y-3">
      <BulkBar count={sel.size} onClear={() => setSel(new Set())}>
        <Button variant="outline" size="sm" onClick={() => setAdjusting(true)}><Pencil /> Adjust stock</Button>
        <Button variant="outline" size="sm" onClick={() => { downloadCsv("inventory.csv", [["SKU", "Name", "On hand", "Price"], ...data.filter((r) => sel.has(r.id)).map((r) => [r.sku, r.name, r.stock, r.price])]); notify(`Exported ${sel.size} products`) }}><Download /> Export</Button>
        <Button variant="outline" size="sm" onClick={() => archive(sel)}><Archive /> Archive</Button>
      </BulkBar>
      <Panel flush>
        <div className="flex flex-wrap items-center gap-3 border-b p-3"><FilterTabs value={tab} onChange={setTab} tabs={[{ value: "all", label: "All", count: data.length }, { value: "low", label: "Low stock", count: data.filter((r) => stockOf(r)[1] === "Low stock").length }, { value: "out", label: "Out of stock", count: data.filter((r) => r.stock === 0).length }]} /><Button className="ml-auto" onClick={() => setAdding(true)}><Plus /> Add product</Button></div>
        <DataTable columns={cols} rows={rows} getRowId={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} resetKey={tab} pageSizes={[8, 25]}
          rowActions={(r) => <RowMenu items={[{ label: "Edit", icon: <Pencil />, onSelect: () => setEditing(r) }, { label: "Archive", icon: <Archive />, onSelect: () => archive(new Set([r.id])) }]} />} />
      </Panel>
      {editing ? <FormModal title="Edit product" description={editing.sku} fields={[{ key: "name", label: "Name" }, { key: "stock", label: "On hand", type: "number" }, { key: "price", label: "Price (USD)", type: "number" }]} initial={{ name: editing.name, stock: String(editing.stock), price: String(editing.price) }} submitLabel="Save changes" onClose={() => setEditing(null)}
        onSubmit={(v) => { setData((d) => d.map((r) => (r.id === editing.id ? { ...r, name: v.name, stock: Number(v.stock) || 0, price: Number(v.price) || 0 } : r))); setEditing(null); notify("Product updated") }} /> : null}
      {adjusting ? <FormModal title={`Adjust stock for ${sel.size} product${sel.size > 1 ? "s" : ""}`} description="Use a negative number to remove stock." fields={[{ key: "by", label: "Change by", type: "number" }]} initial={{ by: "10" }} submitLabel="Apply" onClose={() => setAdjusting(false)}
        onSubmit={(v) => { const by = Number(v.by) || 0; setData((d) => d.map((r) => (sel.has(r.id) ? { ...r, stock: Math.max(0, r.stock + by) } : r))); setAdjusting(false); notify(`Stock changed by ${by > 0 ? "+" : ""}${by}`) }} /> : null}
      {adding ? <FormModal title="Add product" fields={[{ key: "name", label: "Name" }, { key: "stock", label: "On hand", type: "number" }, { key: "price", label: "Price (USD)", type: "number" }]} initial={{ name: "", stock: "0", price: "" }} submitLabel="Add product" onClose={() => setAdding(false)}
        onSubmit={(v) => { setData((d) => [{ id: "n" + d.length, sku: `SKU-${3000 + d.length}`, name: v.name || "New product", category: "New", stock: Number(v.stock) || 0, reorder: 10, price: Number(v.price) || 0 }, ...d]); setAdding(false); notify("Product added") }} /> : null}
    </div>
  )
}

// ── 6. Subscriptions ────────────────────────────────────────────────────────
type Sub = { id: string; name: string; email: string; plan: string; status: "active" | "trial" | "past_due" | "canceled"; next: Date | null; mrr: number }
const SUB_TONE: Record<Sub["status"], [Tone, string]> = { active: ["success", "Active"], trial: ["info", "Trial"], past_due: ["warning", "Past due"], canceled: ["neutral", "Canceled"] }
const subs0: Sub[] = who.map((n, i) => ({ id: "u" + i, name: n.split(".").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "), email: `${n}@example.com`, plan: ["Pro", "Plus", "Starter"][i % 3], status: (["active", "active", "trial", "past_due", "active", "canceled"] as const)[i % 6], next: i % 6 === 5 ? null : new Date(Date.now() + (i * 3 - 5) * day), mrr: [49, 29, 9][i % 3] }))
function Subscriptions({ notify }: { notify: Notify }) {
  const [data, setData] = useState(subs0)
  const [view, setView] = useState<Sub | null>(null)
  const cancel = (r: Sub) => { setData((d) => d.map((s) => (s.id === r.id ? { ...s, status: "canceled", next: null } : s))); notify(`${r.name}'s subscription canceled`) }
  const cols: Column<Sub>[] = [
    { id: "name", header: "Customer", sortValue: (r) => r.name, cell: (r) => <div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-medium text-muted-foreground">{r.name.split(" ").map((w) => w[0]).join("")}</span><div><p className="text-sm font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.email}</p></div></div> },
    { id: "plan", header: "Plan", sortValue: (r) => r.plan, cell: (r) => <span className="rounded-full border px-2 py-0.5 text-xs">{r.plan}</span>, hideOnMobile: true },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge tone={SUB_TONE[r.status][0]} label={SUB_TONE[r.status][1]} /> },
    { id: "next", header: "Next billing", sortValue: (r) => r.next?.getTime() ?? 0, cell: (r) => !r.next ? <span className="text-muted-foreground">Canceled</span> : r.next < new Date() ? <span className="font-medium text-danger">Overdue · {fmt(r.next)}</span> : <span>Renews {fmt(r.next)}</span> },
    { id: "mrr", header: "Monthly", align: "right", sortValue: (r) => r.mrr, cell: (r) => <span className="tnum">{money(r.mrr)}</span> },
  ]
  return (
    <Panel flush>
      <DataTable columns={cols} rows={data} getRowId={(r) => r.id} pageSizes={[8, 25]} onRowClick={setView}
        rowActions={(r) => <RowMenu items={[{ label: "View customer", icon: <UserRound />, onSelect: () => setView(r) }, ...(r.status !== "canceled" ? [{ label: "Cancel", icon: <Ban />, onSelect: () => cancel(r), danger: true, separatorBefore: true }] : [])]} />} />
      {view ? <DetailModal title={view.name} description={view.email} onClose={() => setView(null)} rows={[["Plan", view.plan], ["Status", <StatusBadge key="s" tone={SUB_TONE[view.status][0]} label={SUB_TONE[view.status][1]} />], ["Next billing", view.next ? fmt(view.next) : "—"], ["Monthly", money(view.mrr)]]}
        footer={view.status !== "canceled" ? <Button variant="outline" onClick={() => { cancel(view); setView(null) }}><Ban /> Cancel subscription</Button> : undefined} /> : null}
    </Panel>
  )
}

// ── 7. States ───────────────────────────────────────────────────────────────
function States({ notify }: { notify: Notify }) {
  const cols: Column<Sub>[] = [{ id: "name", header: "Customer", cell: (r) => r.name }, { id: "status", header: "Status", cell: () => null }, { id: "mrr", header: "Monthly", align: "right", cell: () => null }]
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel flush title="Loading"><DataTable columns={cols} rows={[]} getRowId={(r) => r.id} loading /></Panel>
      <Panel flush title="Empty"><DataTable columns={cols} rows={[]} getRowId={(r) => r.id} empty={<EmptyState icon={<FileText />} title="Nothing here yet" description="New records will show up as they come in." action={<Button onClick={() => notify("Add one: wire this to your own form")}><Plus /> Add one</Button>} />} /></Panel>
    </div>
  )
}

function Sec({ n, title, features, children }: { n: string; title: string; features: string; children: ReactNode }) {
  return <section className="space-y-3"><div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{n} · {title}</p><p className="text-sm text-muted-foreground">{features}</p></div>{children}</section>
}

export default function Gallery() {
  const [dark, setDark] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const notify: Notify = (m) => { setToast(m); setTimeout(() => setToast((t) => (t === m ? null : t)), 2600) }
  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-background p-6 text-foreground md:p-10">
        <div className="mx-auto max-w-6xl space-y-12">
          <div className="flex items-start justify-between">
            <div><h1 className="text-2xl font-semibold tracking-tight">table-kit</h1><p className="text-sm text-muted-foreground">Data tables for billing, inventory and memberships. React 19 + Tailwind v4. Every button below works.</p></div>
            <button className="rounded-full border px-4 py-2 text-sm" onClick={() => setDark(!dark)}>{dark ? "Light" : "Dark"}</button>
          </div>
          <Sec n="01" title="Invoices" features="Date range filters the data · tabs with live counts · search · Filter (over $1,000) · Export CSV · Add invoice · View · Send reminder · Duplicate · Delete"><Invoices notify={notify} /></Sec>
          <Sec n="02" title="Products" features="Columns menu · Category filter · star rating · outline status · Edit dialog saves · Archive removes"><Products notify={notify} /></Sec>
          <Sec n="03" title="Projects" features="Search · Status filter · select all + bulk bar (export, put on hold) · View · Mark completed · progress bars"><Projects notify={notify} /></Sec>
          <Sec n="04" title="Shipments" features="Status tabs · search · Track (timeline) · Contact driver (message dialog) · ETA delay · click a row to track"><Shipments notify={notify} /></Sec>
          <Sec n="05" title="Inventory" features="Bulk bar: Adjust stock, Export CSV, Archive · Add product · Edit · low / out-of-stock tabs"><Inventory notify={notify} /></Sec>
          <Sec n="06" title="Subscriptions" features="Click a row or View customer · Cancel changes the status · overdue highlight"><Subscriptions notify={notify} /></Sec>
          <Sec n="07" title="Loading and empty states" features="Skeleton rows · empty state with action"><States notify={notify} /></Sec>
        </div>
      </div>
      {toast ? <div role="status" className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg">{toast}</div> : null}
    </div>
  )
}
