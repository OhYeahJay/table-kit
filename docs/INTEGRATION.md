# Integrating table-kit

How to add table-kit to an existing React app without reading the demo source.

**Contents:** [Requirements](#requirements) · [Install packages](#1-install-packages) · [Copy files](#2-copy-the-files) · [Load styles](#3-load-the-styles) · [Framework notes](#4-framework-notes) · [Use the components](#5-use-the-components) · [Connect real data](#6-connect-real-data) · [Props reference](#props-reference) · [Production notes](#production-notes-and-limitations) · [Troubleshooting](#troubleshooting) · [Run the demo](#run-the-demo-locally)

## Requirements

| Need | Version | Notes |
|---|---|---|
| React + React DOM | 19 | Built and tested on 19.2.3. React 18 not tested |
| Tailwind CSS | 4 | v4 syntax (`@theme inline`, `@custom-variant`). Not compatible with v3 config files |
| TypeScript | 5+ (recommended) | Components are `.tsx`; plain JS projects need a build step that handles TSX |
| Bundler | Vite or Next.js | Both verified (see [Framework notes](#4-framework-notes)) |

## 1. Install packages

```bash
npm install radix-ui lucide-react class-variance-authority clsx tailwind-merge
```

Tailwind v4 itself, if your app does not have it yet (Vite):

```bash
npm install tailwindcss @tailwindcss/vite
```

| Package | Used for |
|---|---|
| `radix-ui` | Checkbox, Select, Dropdown menu (accessible primitives) |
| `lucide-react` | Icons (sort arrows, chevrons, "…", columns) |
| `class-variance-authority` | Button and badge variants |
| `clsx` + `tailwind-merge` | The `cn()` class helper in `src/lib/utils.ts` |

React and Tailwind are assumed to be installed already.

## 2. Copy the files

Simplest: copy the whole `src/` folder (20 small files) to `src/table-kit/` in your app, keep the folder structure, and import from `./table-kit`.

Want less? Copy only what each piece needs. Always include `lib/utils.ts` and `tokens.css`.

| You want | Copy these files (under `src/`) | Extra npm packages |
|---|---|---|
| `DataTable` | `components/data-table/DataTable.tsx`, `components/ui/{button,checkbox,select,skeleton,table}.tsx` | radix-ui, lucide-react, cva |
| `RowMenu` | `components/data-table/RowMenu.tsx`, `components/ui/{button,dropdown-menu}.tsx` | radix-ui, lucide-react, cva |
| `ColumnsMenu` | `components/data-table/ColumnsMenu.tsx`, `components/ui/{button,dropdown-menu}.tsx` | radix-ui, lucide-react, cva |
| `BulkBar` | `components/data-table/BulkBar.tsx`, `components/ui/button.tsx` | radix-ui, cva |
| `StatusBadge`, `FilterTabs`, `Panel`, `EmptyState` | `components/kit/*.tsx` | none beyond clsx + tailwind-merge |
| Always | `lib/utils.ts`, `tokens.css` | clsx, tailwind-merge |
| Optional | `index.ts` (re-exports; edit it if you copied a subset), `components/ui/{input,label,badge,dialog}.tsx` (the examples use `Input`) | |

Resulting layout:

```text
your-app/
└── src/
    ├── main.tsx            ← imports your global CSS
    └── table-kit/          ← copied from this repo's src/
        ├── index.ts
        ├── tokens.css
        ├── lib/utils.ts
        └── components/{data-table,kit,ui}/
```

If you copied a subset, delete the lines from `index.ts` that point at files you did not copy. Otherwise the build fails with "Cannot find module".

## 3. Load the styles

table-kit's look comes from CSS variables (colors, radius, shadows) in `tokens.css`. Pick one option.

### Option A: a new app (no Tailwind setup yet)

Import `tokens.css` once at your entry point. It already contains `@import "tailwindcss"`:

```tsx
// src/main.tsx
import "./table-kit/tokens.css"
```

Vite also needs the Tailwind plugin:

```ts
// vite.config.ts
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
export default defineConfig({ plugins: [react(), tailwindcss()] })
```

### Option B: an app that already has Tailwind

Do not import `tokens.css` as-is: its first line would load Tailwind a second time. Instead, merge it into your own global stylesheet:

1. Open your global CSS (the one with `@import "tailwindcss";`)
2. Paste the contents of `tokens.css` **below** your existing `@import "tailwindcss";`
3. Delete the pasted copy's first three lines (`@import "tailwindcss";` and the two `@source` lines)
4. If your app already defines tokens with the same names (`--background`, `--primary`, `--border` …), they now collide: keep the table-kit values or rename yours

Tailwind v4 scans your project for class names on its own, so the copied folder is picked up without an `@source` line. Only add `@source "./path"` if you placed the files outside the project root.

Checked: a Vite app built this way outputs `bg-success-soft`, `shadow-card`, `.tnum` and the other classes the components use.

### What `tokens.css` changes globally

It is not scoped to the components. After loading it, your whole app gets:

| Rule | Effect |
|---|---|
| `body` background and text color | Uses `--background` / `--foreground` |
| `body { font-size: 0.875rem }` | 14px base text |
| `* { border-color }` | Every border defaults to `--border` |
| `button:not(:disabled) { cursor: pointer }` | Pointer cursor on buttons |
| `:focus-visible` outline | 2px ring-colored outline on keyboard focus |

If this clashes with your design, delete the lines you do not want from `tokens.css`; the components do not depend on the `body` and `*` rules.

### Dark mode

Dark colors apply when an ancestor has the `dark` class (usually `<html class="dark">`). See [CUSTOMIZATION](CUSTOMIZATION.md#dark-mode) for a toggle.

## 4. Framework notes

### Vite

Option A or B above. Nothing else needed.

### Next.js (App Router)

Verified with a Next.js production build.

1. Tailwind v4 for Next uses PostCSS: `npm install tailwindcss @tailwindcss/postcss`, then `postcss.config.mjs`:

   ```js
   export default { plugins: { "@tailwindcss/postcss": {} } }
   ```
2. Put the merged tokens in `app/globals.css` (Option B recipe) and import it in `app/layout.tsx`
3. table-kit files do **not** contain `"use client"`. Use the components only inside a file that starts with `"use client"`:

   ```tsx
   "use client"
   import { DataTable } from "@/components/table-kit"
   ```
4. A page (server component) then imports that client file and passes it plain data

Without the directive, `next build` stops with: `You're importing a component that needs useState / useSyncExternalStore ... only works in a Client Component`.

### Import paths

The examples import from `"../../src"`. After copying, use your own path, for example `"./table-kit"` or an alias such as `"@/table-kit"` (set the alias in `tsconfig.json` `paths` and in your bundler).

## 5. Use the components

### Smallest table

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

What to notice:

- `columns` describe cells; `rows` are your objects; `getRowId` must return a **unique string**
- A column is sortable only if it has `sortValue`
- Money: store integer cents, format in `cell`, sort by the integer
- Click a header: ascending → descending → unsorted

### Selection and bulk actions

Selection is controlled. You own a `Set<string>` of row ids:

```tsx
const [selected, setSelected] = useState<Set<string>>(new Set())

<BulkBar count={selected.size} onClear={() => setSelected(new Set())}>
  <Button size="sm" variant="outline">Export</Button>
</BulkBar>
<DataTable selectable selected={selected} onSelectedChange={setSelected} /* ... */ />
```

- The header checkbox selects / clears **the current page only**
- `BulkBar` renders nothing when `count` is 0
- Clear selection yourself when the data changes (for example after a delete or filter change), otherwise ids of rows that are gone stay selected

### Row menu

```tsx
rowActions={(row) => (
  <RowMenu
    items={[
      { label: "View", onSelect: () => open(row) },
      { label: "Delete", danger: true, separatorBefore: true, onSelect: () => remove(row.id) },
    ]}
  />
)}
```

Clicks on the checkbox and the row menu do not trigger `onRowClick`.

### Tabs with counts, search, empty state

`FilterTabs` is controlled and holds no filtering logic: compute the filtered rows yourself, and pass `resetKey` so the table returns to page 1 when the filter changes. The full pattern is in the [live-data example](#6-connect-real-data).

### Show / hide columns

```tsx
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
```

## 6. Connect real data

The demo uses synthetic arrays. In your app the table needs three things from you: `rows`, a `loading` flag, and an `empty` element. This example loads from `GET /api/invoices` and covers loading, error, empty, tabs with counts, search, selection, bulk bar and a row menu:

```tsx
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
```

To adapt it:

1. Replace the `fetch("/api/invoices")` URL and the `Invoice` type with yours
2. If your API uses other field names, map them once when the response arrives (not inside `cell`)
3. Map your status values to `Tone` + label in the `STATUS` object. **Every status your API can return needs an entry**, otherwise that row throws (`Cannot read properties of undefined`). Add a fallback if the set is open-ended: `STATUS[row.status] ?? { tone: "neutral", label: row.status }`
4. For auth, add your token or cookie options to `fetch`
5. With a data library (TanStack Query, SWR), pass `data ?? []` as `rows` and `isLoading` as `loading`; the table does not care where rows come from

Quick local check without a backend: in your dev server, return JSON for the route, or temporarily replace the `fetch` with `Promise.resolve([...])`.

## Props reference

### `DataTable<T>`

| Prop | Type | Default | Purpose |
|---|---|---|---|
| `columns` | `Column<T>[]` | required | Column definitions |
| `rows` | `T[]` | required | Full data set (sorted and paged in the browser) |
| `getRowId` | `(row) => string` | required | Unique, stable id per row |
| `loading` | `boolean` | `false` | Shows 5 skeleton rows |
| `empty` | `ReactNode` | none | Shown under the header when `rows` is empty and not loading |
| `selectable` | `boolean` | `false` | Adds a checkbox column |
| `selected` | `Set<string>` | empty set | Selected row ids (controlled) |
| `onSelectedChange` | `(next: Set<string>) => void` | none | Called with a new `Set` |
| `rowActions` | `(row) => ReactNode` | none | Last cell of each row, usually `<RowMenu />` |
| `onRowClick` | `(row) => void` | none | Makes rows clickable (pointer cursor) |
| `pageSizes` | `number[]` | `[10, 25, 50]` | Rows-per-page options; the first is the initial size |
| `resetKey` | `string` | `""` | When it changes, the table goes back to page 1 |
| `defaultSort` | `{ id: string; dir: "asc" \| "desc" } \| null` | `null` | Initial sort (column `id` must have `sortValue`) |

### `Column<T>`

| Field | Type | Purpose |
|---|---|---|
| `id` | `string` | Unique within the table; used for sorting and `ColumnsMenu` |
| `header` | `string` | Header label |
| `cell` | `(row) => ReactNode` | Renders the cell |
| `sortValue` | `(row) => string \| number` | Makes the header sortable. Numbers sort numerically, strings with `localeCompare`. For dates return a timestamp (`new Date(x).getTime()`) |
| `align` | `"left" \| "right"` | Right-align numbers and money |
| `hideOnMobile` | `boolean` | Hide this column below the `lg` breakpoint (1024px) |
| `className` | `string` | Extra classes on header and cells |

### `RowMenu`

| Prop | Type | Default | Purpose |
|---|---|---|---|
| `items` | `RowMenuItem[]` | required | Menu entries |
| `label` | `string` | `"Row actions"` | Accessible name of the "…" button |

`RowMenuItem`: `{ label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean; separatorBefore?: boolean }`. `label` must be unique within the menu.

### `ColumnsMenu`

| Prop | Type | Purpose |
|---|---|---|
| `columns` | `{ id: string; header: string }[]` | All columns that can be toggled |
| `visible` | `Set<string>` | Ids currently shown (you store this) |
| `onChange` | `(next: Set<string>) => void` | Called with the new set |

### `BulkBar`

| Prop | Type | Purpose |
|---|---|---|
| `count` | `number` | Selected rows; renders nothing at 0 |
| `onClear` | `() => void` | "Clear selection" button |
| `children` | `ReactNode` | Your action buttons |

### `FilterTabs`

| Prop | Type | Purpose |
|---|---|---|
| `tabs` | `{ value: string; label: string; count?: number }[]` | Tabs; `count` is optional |
| `value` | `string` | Active tab value |
| `onChange` | `(value: string) => void` | Tab clicked |
| `className` | `string` | Extra classes |

The `FilterTab` type is not exported from `index.ts`; write the shape inline or add `export type { FilterTab }` yourself.

### `StatusBadge`

| Prop | Type | Default | Purpose |
|---|---|---|---|
| `label` | `string` | required | Text |
| `tone` | `"success" \| "warning" \| "danger" \| "info" \| "neutral" \| "accent"` | `"neutral"` | Color |
| `variant` | `"soft" \| "outline" \| "plain"` | `"soft"` | Tinted pill, bordered pill, or dot + text |
| `dot` | `boolean` | `true` | Colored dot before the label |

### `Panel`

| Prop | Type | Purpose |
|---|---|---|
| `title`, `description` | `ReactNode` | Header text |
| `action` | `ReactNode` | Right side of the header (search box, buttons) |
| `flush` | `boolean` | No padding around the body; use for tables |
| `fill` | `boolean` | Stretch to the height of the grid row |
| `className`, `bodyClassName` | `string` | Extra classes |

### `EmptyState`

| Prop | Type | Purpose |
|---|---|---|
| `title` | `string` | Required headline |
| `description` | `ReactNode` | Supporting text |
| `icon` | `ReactNode` | Icon in a round badge (e.g. a lucide icon) |
| `action` | `ReactNode` | Button under the text |
| `className` | `string` | Extra classes |

## Production notes and limitations

| Topic | Behaviour | What to do |
|---|---|---|
| Large data | All rows are sorted in the browser and kept in memory; no virtualization | Fine for hundreds to a few thousand rows. For more, filter and page on the server and pass only the current page, accepting that the footer count and page numbers then describe that page |
| Server-side sort/pagination | Not built in | Fetch pages yourself; there is no `onSortChange` or `totalRows` prop |
| Sort stability | Sort state lives inside the table and survives data refreshes | Pass `defaultSort` for the initial order |
| Selection | Only ids are stored, across pages | Clear it when rows change or are deleted |
| Duplicate ids | Break row keys and selection | Make `getRowId` unique and stable (use the database id, not the array index) |
| Money and dates | Not formatted by the library | Format in `cell`, sort by number/timestamp, use `Intl.NumberFormat` / `Intl.DateTimeFormat` |
| Translations | English strings are in the source | See [CUSTOMIZATION](CUSTOMIZATION.md#text-and-translation) |
| Accessibility | Sortable headers set `aria-sort`; checkboxes, pagination buttons and the row menu have labels | `FilterTabs` uses tab roles but has no arrow-key navigation; add it if your audience needs it. Run your own audit for your final design |
| Security | Cells render whatever you return | React escapes strings; never put untrusted HTML into a cell with `dangerouslySetInnerHTML` |
| Global CSS | `tokens.css` sets body, border and focus defaults | See [What tokens.css changes globally](#what-tokenscss-changes-globally) |
| Versions | Radix, lucide and Tailwind release often | Pin versions in your lockfile and re-test after upgrades |

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Table renders with no styling | `tokens.css` not imported, or Tailwind plugin missing | Option A/B in [Load the styles](#3-load-the-styles); on Vite add `@tailwindcss/vite`, on Next add `@tailwindcss/postcss` |
| Some classes missing (no colors, no shadow) | Files outside the project root, so Tailwind did not scan them | Add `@source "./path/to/table-kit";` to your CSS |
| Colors wrong or everything gets a new background | `body` rules from `tokens.css`, or your own tokens collide | [What tokens.css changes globally](#what-tokenscss-changes-globally) |
| Tailwind CSS appears twice / bundle grew | `tokens.css` imported into an app that already imports Tailwind | Use Option B |
| `Cannot find module 'radix-ui'` (or lucide-react, clsx …) | Package not installed | Run the install command in step 1 |
| `Cannot find module './components/...'` | `index.ts` re-exports a file you did not copy | Copy the file or delete that line |
| TS2882 "Cannot find module or type declarations for side-effect import of '….css'" | No CSS module declaration | Add `/// <reference types="vite/client" />` (Vite) or use Next's generated types |
| Next.js: "needs useState / only works in a Client Component" | Used in a server component | Put `"use client"` at the top of the file that uses the components |
| `Cannot read properties of undefined` in a `cell` | A status value from your API has no entry in your tone map | Add the entry or a fallback |
| Every row selected/unselected together | `getRowId` returns the same value for all rows | Return a unique id |
| Sorting dates is wrong | `sortValue` returns formatted text | Return a timestamp number |
| Page stays on page 3 after filtering | Filter changed but `resetKey` did not | Pass a `resetKey` built from the filter (for example `` `${tab}|${query}` ``) |
| Empty `rows` shows nothing | No `empty` prop | Pass `empty={<EmptyState title="…" />}` |
| Dark mode does nothing | No `dark` class on an ancestor | `document.documentElement.classList.add("dark")` |
| Type errors on `lib` / `Set` | `tsconfig` targets old JS | Use `"target": "ES2020"` or newer and `"lib": ["ES2022", "DOM", "DOM.Iterable"]` |

## Run the demo locally

```bash
git clone https://github.com/abstractunit/table-kit.git
cd table-kit
npm install
npm run dev        # gallery with synthetic data
npm run typecheck  # src, demo, docs/examples
npm run build      # single-file demo in site/
```
