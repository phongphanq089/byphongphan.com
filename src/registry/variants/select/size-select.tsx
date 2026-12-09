import { Field, FieldLabel } from "@/registry/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"

const SIZES = [
  { size: "sm", label: "Small (sm)" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large (lg)" },
] as const

export function SizeSelect() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4 p-6">
      {SIZES.map(({ size, label }) => (
        <Field key={size}>
          <FieldLabel htmlFor={`select-size-${size}`}>{label}</FieldLabel>
          <Select defaultValue="react">
            <SelectTrigger id={`select-size-${size}`} size={size}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="react">React 19</SelectItem>
              <SelectItem value="tanstack">TanStack Start</SelectItem>
              <SelectItem value="nextjs">Next.js 15</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      ))}
    </div>
  )
}

export default SizeSelect
