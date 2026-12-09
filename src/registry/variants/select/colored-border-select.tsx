import { Field } from "@/registry/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"

export function ColoredBorderSelect() {
  return (
    <Field className="w-xs">
      <Select defaultValue="react">
        <SelectTrigger className="w-full border-pp-primary/70 hover:border-pp-primary focus-visible:outline-pp-primary/60 dark:border-pp-primary/70 dark:hover:border-pp-primary">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="react">React</SelectItem>
          <SelectItem value="vue">Vue</SelectItem>
          <SelectItem value="angular">Angular</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  )
}
