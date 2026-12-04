import { Columns3 } from "lucide-react"
import { Button } from "../ui/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "../ui/dropdown-menu"

/** "Columns" button with a checklist. Keep the visible ids in state and filter your columns with them. */
export function ColumnsMenu({ columns, visible, onChange }: { columns: { id: string; header: string }[]; visible: Set<string>; onChange: (next: Set<string>) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline"><Columns3 /> Columns</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {columns.map((c) => (
          <DropdownMenuCheckboxItem
            key={c.id}
            checked={visible.has(c.id)}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={(on) => { const n = new Set(visible); on ? n.add(c.id) : n.delete(c.id); onChange(n) }}
          >{c.header}</DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
