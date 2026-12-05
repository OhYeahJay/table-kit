// The smallest useful table: sorting, pagination and a status chip.
import { DataTable, StatusBadge, type Column, type Tone } from "../../src"

type Invoice = { id: string; number: string; customer: string; amountCents: number; status: "paid" | "unpaid" | "past_due" }

const rows: Invoice[] = [
  { id: "1", number: "INV-1001", customer: "Ava Stone", amountCents: 4500, status: "paid" },
  { id: "2", number: "INV-1002", customer: "Liam Park", amountCents: 12000, status: "unpaid" },
  { id: "3", number: "INV-1003", customer: "Noah Reed", amountCents: 990, status: "past_due" },
  { id: "4", number: "INV-1004", customer: "Mia Cole", amountCents: 32500, status: "paid" },
  { id: "5", number: "INV-1005", customer: "Zoe Lang", amountCents: 7800, status: "paid" },
  { id: "6", number: "INV-1006", customer: "Ethan Fox", amountCents: 2500, status: "unpaid" },
  { id: "7", number: "INV-1007", customer: "Ivy Moss", amountCents: 15000, status: "past_due" },
]

const STATUS: Record<Invoice["status"], { tone: Tone; label: string }> = {
  paid: { tone: "success", label: "Paid" },
  unpaid: { tone: "warning", label: "Unpaid" },
  past_due: { tone: "danger", label: "Past due" },
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const columns: Column<Invoice>[] = [
  { id: "number", header: "Invoice", sortValue: (r) => r.number, cell: (r) => <span className="font-mono text-xs">{r.number}</span> },
  { id: "customer", header: "Customer", sortValue: (r) => r.customer, cell: (r) => r.customer, hideOnMobile: true },
  { id: "amount", header: "Amount", align: "right", sortValue: (r) => r.amountCents, cell: (r) => <span className="tnum">{usd.format(r.amountCents / 100)}</span> },
  { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge tone={STATUS[r.status].tone} label={STATUS[r.status].label} /> },
]

export function BasicTable() {
  return <DataTable columns={columns} rows={rows} getRowId={(r) => r.id} pageSizes={[5, 10]} defaultSort={{ id: "amount", dir: "desc" }} />
}
