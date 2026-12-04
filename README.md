# table-kit

![license](https://img.shields.io/badge/license-MIT-green) ![react](https://img.shields.io/badge/react-19-blue) ![tailwind](https://img.shields.io/badge/tailwind-v4-06b6d4)

> Data tables for billing, inventory and memberships. React 19 + Tailwind v4. Copy-paste.

**[▶ Live demo](https://OhYeahJay.github.io/table-kit/)**

<p align="center"><img src="docs/table-kit-hero.png" alt="table-kit" width="640"></p>

## What's inside

| Piece | What |
|---|---|
| `DataTable` | Typed columns, sortable headers, pagination (rows per page), row selection, loading skeleton, empty slot, clickable rows |
| `RowMenu` | The "…" menu at the end of a row, with danger items and separators |
| `BulkBar` | Appears above the table while rows are selected |
| `FilterTabs` | Status tabs with counts: All 24 / Draft 4 / Past due 6 |
| `StatusBadge` | Tone + label chip; `soft`, `outline` or `plain` variants |
| `ColumnsMenu` | "Columns" button to show / hide columns |
| `Panel`, `EmptyState` | Surface and empty-state helpers |

## Examples in the demo
1. **Invoices** → date range, tabs with counts, search, filter, export CSV, add; view, remind, duplicate, delete
2. **Products** → thumbnail cell, Columns menu (show / hide), star rating, outline status
3. **Projects** → search, outline status, dates, budget, progress bar
4. **Shipments** → status tabs, route, vehicle + driver, ETA with delay; track timeline, contact driver
5. **Inventory** → selection, bulk bar, stock-level bar, low / out-of-stock tabs
6. **Subscriptions** → avatar cell, plan chip, overdue highlight, clickable rows
7. **States** → loading and empty

## Use

```tsx
const columns: Column<Invoice>[] = [
  { id: "price", header: "Price", sortValue: (r) => r.price, cell: (r) => money(r.price) },
  { id: "status", header: "Status", cell: (r) => <StatusBadge tone="success" label="Paid" /> },
]

<DataTable
  columns={columns}
  rows={invoices}
  getRowId={(r) => r.id}
  selectable
  selected={selected}
  onSelectedChange={setSelected}
  rowActions={(r) => <RowMenu items={[{ label: "View", onSelect: () => open(r) }]} />}
/>
```

## Install
1. Copy `src/` into your app and import `src/tokens.css` once (light + dark tokens)
2. Install: `react`, `radix-ui`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, Tailwind v4

## Develop
- `npm install` → `npm run dev`
- `npm run build` → single-file demo in `site/`
- `npm run typecheck`

## License
MIT
