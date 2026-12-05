// Let people hide columns. Keep the visible ids in state and filter your columns with them.
import { useState } from "react"
import { ColumnsMenu, DataTable, Panel, type Column } from "../../src"

type Product = { id: string; name: string; sku: string; stock: number; price: number }
const rows: Product[] = [
  { id: "1", name: "Canvas tote", sku: "TOT-001", stock: 42, price: 24 },
  { id: "2", name: "Steel bottle", sku: "BTL-014", stock: 8, price: 32 },
  { id: "3", name: "Desk lamp", sku: "LMP-220", stock: 0, price: 58 },
]
const all: Column<Product>[] = [
  { id: "name", header: "Product", sortValue: (r) => r.name, cell: (r) => r.name },
  { id: "sku", header: "SKU", cell: (r) => <span className="font-mono text-xs">{r.sku}</span> },
  { id: "stock", header: "Stock", align: "right", sortValue: (r) => r.stock, cell: (r) => <span className="tnum">{r.stock}</span> },
  { id: "price", header: "Price", align: "right", sortValue: (r) => r.price, cell: (r) => <span className="tnum">${r.price}</span> },
]

export function ProductsTable() {
  const [visible, setVisible] = useState(new Set(all.map((c) => c.id)))
  return (
    <Panel title="Products" flush action={<ColumnsMenu columns={all} visible={visible} onChange={setVisible} />}>
      <DataTable columns={all.filter((c) => visible.has(c.id))} rows={rows} getRowId={(r) => r.id} />
    </Panel>
  )
}
