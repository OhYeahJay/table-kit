# table-kit

![license](https://img.shields.io/badge/license-MIT-green) ![react](https://img.shields.io/badge/react-19-blue) ![tailwind](https://img.shields.io/badge/tailwind-v4-06b6d4)

> Data tables for billing, inventory and membership dashboards. React 19 + Tailwind v4. Copy-paste, no package to install.

**[▶ Live demo](https://abstractunit.github.io/table-kit/)**

<p align="center"><img src="docs/table-kit-hero.png" alt="table-kit" width="640"></p>

## What it does

- Gives a SaaS dashboard its table screens without building them from scratch
- Solves the repeat work around a list of records:
  - sortable headers, pagination, rows-per-page
  - row selection with a bulk-action bar
  - status tabs with counts, status chips, row menus, a columns picker
  - loading skeleton and empty state
- You own the code: copy `src/` into your app and edit it
- Data stays yours: you pass `rows`, the table never fetches anything

## What's inside

| Piece | What |
|---|---|
| `DataTable` | Typed columns, sortable headers, pagination, row selection, loading skeleton, empty slot, clickable rows |
| `RowMenu` | The "…" menu at the end of a row, with danger items and separators |
| `BulkBar` | Appears above the table while rows are selected |
| `FilterTabs` | Status tabs with counts: All 24 / Draft 4 / Past due 6 |
| `StatusBadge` | Tone + label chip; `soft`, `outline` or `plain` variants |
| `ColumnsMenu` | "Columns" button to show / hide columns |
| `Panel`, `EmptyState` | Surface and empty-state helpers |

## Quick start (5 steps)

1. Have a React 19 + Tailwind v4 app (Vite or Next.js)
2. Install: `npm install radix-ui lucide-react class-variance-authority clsx tailwind-merge`
3. Copy this repo's `src/` folder into your app, e.g. as `src/table-kit/`
4. Load the design tokens once, in your global CSS:
   - new app: `import "./table-kit/tokens.css"`
   - existing Tailwind app: see [Existing Tailwind app](docs/INTEGRATION.md#option-b-an-app-that-already-has-tailwind)
5. Render a table:

```tsx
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
```

Change the `../../src` imports to wherever you put the folder (`./table-kit`).

## Guides

| Guide | Read it when |
|---|---|
| [docs/INTEGRATION.md](docs/INTEGRATION.md) | Adding table-kit to your app: files, dependencies, CSS, Next.js, props, real data, troubleshooting |
| [docs/CUSTOMIZATION.md](docs/CUSTOMIZATION.md) | Changing colors, radius, fonts, dark mode, status colors, text, page sizes |
| [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) | Licenses of the code and packages table-kit builds on |

## Examples

| File | Shows |
|---|---|
| [docs/examples/basic-table.tsx](docs/examples/basic-table.tsx) | Smallest useful table: sorting, pagination, status chips |
| [docs/examples/invoices-live-data.tsx](docs/examples/invoices-live-data.tsx) | Data from your API: loading, error, empty, tabs with counts, search, selection, bulk bar, row menu |
| [docs/examples/columns-visibility.tsx](docs/examples/columns-visibility.tsx) | Show / hide columns with `ColumnsMenu` |
| [demo/Gallery.tsx](demo/Gallery.tsx) | Seven fuller screens (invoices, products, projects, shipments, inventory, subscriptions, states) with synthetic data |

## Run the demo locally

1. `git clone https://github.com/abstractunit/table-kit.git && cd table-kit`
2. `npm install`
3. `npm run dev` → open the printed URL
4. `npm run typecheck` → checks `src/`, `demo/` and `docs/examples/`
5. `npm run build` → single-file demo in `site/`

## Limitations

- Sorting and pagination run in the browser on the `rows` you pass; there is no server-side mode
- Fine for hundreds to a few thousand rows; no row virtualization
- Built and tested on React 19 and Tailwind v4; React 18 and Tailwind v3 are not supported or tested
- Interface text is English and lives in the source (see [CUSTOMIZATION](docs/CUSTOMIZATION.md#text-and-translation))
- The demo data is synthetic

## License

MIT, see [LICENSE](LICENSE). Some files derive from shadcn/ui (MIT); see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
