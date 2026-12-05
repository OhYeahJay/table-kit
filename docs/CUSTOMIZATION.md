# Customizing table-kit

Everything is plain files in your repo. Most changes are CSS variables; behaviour changes are small edits to the copied components.

**Contents:** [Accent color](#accent-color) · [Colors](#colors) · [Radius and shadows](#radius-and-shadows) · [Dark mode](#dark-mode) · [Fonts](#fonts-and-typography) · [Status colors](#status-colors-and-badges) · [Columns](#columns) · [Page sizes](#page-sizes-and-behaviour) · [Text and translation](#text-and-translation) · [Adding functionality](#adding-functionality)

## Accent color

The accent drives the active tab ring, selected-row bar, bulk bar tint, focus ring and primary buttons. Three variables:

| Variable | Used for |
|---|---|
| `--primary` | Buttons, selected-row border, accent badges |
| `--primary-soft` | Bulk bar and accent-badge background |
| `--ring` | Focus ring |

Values are HSL channels without `hsl()`: `H S% L%`.

Re-brand in your global CSS, after `tokens.css`:

```css
:root {
  --primary: 160 84% 30%;
  --primary-soft: 160 60% 94%;
  --ring: 160 84% 30%;
}
.dark {
  --primary: 160 70% 45%;
  --primary-soft: 160 40% 14%;
  --ring: 160 70% 45%;
}
```

Or at runtime (for theming per tenant):

```ts
const s = document.documentElement.style
s.setProperty("--primary", "160 84% 30%")
s.setProperty("--primary-soft", "160 60% 94%")
s.setProperty("--ring", "160 84% 30%")
```

Checked in a browser: the new values reach `bg-primary-soft` and `text-primary` immediately. Remember to set both the light and the `.dark` value, otherwise dark mode keeps the old accent.

## Colors

All colors are variables at the top of `tokens.css` (`:root` for light, `.dark` for dark):

| Group | Variables |
|---|---|
| Surfaces | `--background` (page), `--card`, `--popover` |
| Text | `--foreground`, `--muted-foreground` |
| Lines | `--border`, `--input` |
| Neutral fills | `--secondary`, `--muted`, `--accent` |
| Status | `--success`, `--warning`, `--danger`, `--info` and their `-soft` washes |

Rules of thumb:

- Keep text-on-background contrast at least 4.5:1 (check with a contrast tool after changing)
- Status `-soft` values include an alpha (`160 84% 40% / 0.10`): keep the `/ alpha` part
- Edit values in `tokens.css` or override them later in your own CSS; do not edit component files for color

## Radius and shadows

| Variable | Effect |
|---|---|
| `--radius` (default `0.75rem`) | Base corner radius. `rounded-xl` surfaces use `radius + 4px`, `rounded-md` elements use `radius - 2px` |
| `--shadow-color` | HSL channels of the shadow tint |
| `--shadow-card`, `--shadow-pop` | Defined in `@theme inline`; edit there to change card / popover shadows |

Checked: setting `--radius: 0.25rem` produced 8px on `rounded-xl` (`0.25rem + 4px`).

## Dark mode

The `dark` variant is `.dark` on any ancestor. A minimal toggle that remembers the choice:

```tsx
function toggleDark() {
  const on = document.documentElement.classList.toggle("dark")
  localStorage.setItem("theme", on ? "dark" : "light")
}
// on load (before first paint, e.g. in index.html or layout):
if (localStorage.getItem("theme") === "dark") document.documentElement.classList.add("dark")
```

To follow the OS instead, replace the variant line in `tokens.css`:

```css
@custom-variant dark (@media (prefers-color-scheme: dark));
```

and move the `.dark { ... }` variables into `@media (prefers-color-scheme: dark) { :root { ... } }`.

Checked: toggling `.dark` switches the body background from light to `rgb(11, 12, 14)`.

## Fonts and typography

| Goal | How |
|---|---|
| Set the app font | Add your own rule: `body { font-family: "Inter", system-ui, sans-serif; }` |
| Base size | `tokens.css` sets `body { font-size: 0.875rem }` (14px); change it there |
| Numbers that line up | The `.tnum` class (tabular numbers) is used in the footer counts; add it to your own number cells so digits line up |

Note: `tokens.css` defines `--font-sans` as `var(--font-inter), ui-sans-serif, ...`. That only affects elements that use Tailwind's `font-sans` class. Body text does **not** use it automatically, so set `font-family` on `body` yourself as above. With `next/font`, expose the font as `--font-inter` and add `font-sans` to your `<body className>`.

## Status colors and badges

`StatusBadge` takes a `tone`. Two maps in `components/kit/status-badge.tsx` decide the colors:

```ts
const TINT: Record<Tone, string> = { success: "bg-success-soft text-success", /* ... */ }
const DOT:  Record<Tone, string> = { success: "bg-success", /* ... */ }
```

| Goal | How |
|---|---|
| Change what "success" looks like | Change `--success` / `--success-soft` in `tokens.css` |
| Map your own statuses | In your code: `{ refunded: { tone: "info", label: "Refunded" } }` and pass to `StatusBadge` |
| Add a new tone (e.g. `purple`) | Add it to the `Tone` type, `TINT`, `DOT`; add `--purple` / `--purple-soft` variables and `--color-purple` / `--color-purple-soft` lines in `@theme inline` |
| Different shape | Use `variant="outline"` or `"plain"`; or edit the `shell` classes |
| No dot | `dot={false}` |

## Columns

| Goal | How |
|---|---|
| Right-align numbers | `align: "right"` |
| Fixed width / nowrap | `className: "w-32 whitespace-nowrap"` (applies to header and cells) |
| Hide on small screens | `hideOnMobile: true` (hidden below 1024px) |
| Truncate long text | `cell: (r) => <span className="block max-w-56 truncate">{r.name}</span>` |
| Two lines in one cell | Return a fragment with a muted second line: `<div>{r.name}<div className="text-xs text-muted-foreground">{r.email}</div></div>` |
| Avatar, thumbnail, progress bar | Return any JSX from `cell`; see `demo/Gallery.tsx` |
| Let users hide columns | [`ColumnsMenu`](INTEGRATION.md#show--hide-columns) |
| Custom sort | `sortValue` can return anything comparable: a rank number, a lowercase string, a timestamp |
| Default order | `defaultSort={{ id: "date", dir: "desc" }}` |
| Sticky header, row striping, density | Not built in; edit the table primitives in `components/ui/table.tsx` |

## Page sizes and behaviour

| Goal | How |
|---|---|
| Rows per page choices | `pageSizes={[5, 10, 20]}` (first value is the initial size) |
| Always show everything | `pageSizes={[1000]}`; the footer still shows, remove it in `DataTable.tsx` if unwanted |
| Row click | `onRowClick={(row) => navigate(...)}` |
| Jump to page 1 on filter change | `resetKey={`${tab}|${query}`}` |
| Selection scope | Header checkbox is per page; to select all matching rows, add a button in `BulkBar` that sets all ids |

## Text and translation

Fixed English strings live in the source. To translate, edit them or turn them into props:

| Text | File |
|---|---|
| "Rows", "Page x of y", "x–y of z", "selected ·", "Select all on this page", "Select row", "Previous page", "Next page", "Actions" | `components/data-table/DataTable.tsx` |
| "Columns" | `components/data-table/ColumnsMenu.tsx` |
| "selected", "Clear selection" | `components/data-table/BulkBar.tsx` |
| "Row actions" | `RowMenu` prop `label` (already configurable) |

Number and date formatting is yours: use `Intl.NumberFormat(locale)` / `Intl.DateTimeFormat(locale)` inside `cell`.

## Adding functionality

| Wanted | Where to start |
|---|---|
| Server-side sort / paging | Lift `sort` and `page` state out of `DataTable.tsx` into props and fetch in your app |
| Row expansion | Render a second `TableRow` under each row in `DataTable.tsx` |
| Column resizing, virtualization | Out of scope; consider TanStack Table / Virtual and keep the `ui/` components for styling |
| Dialogs and forms | `components/ui/dialog.tsx`, `input.tsx`, `label.tsx` are included and used in the demo |
