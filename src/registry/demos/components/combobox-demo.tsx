import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/ui/combobox"
import { Field, FieldLabel } from "@/registry/ui/field"

interface Framework {
  label: string
  value: string
}

const FRAMEWORKS: Framework[] = [
  { label: "React 19", value: "react" },
  { label: "TanStack Start", value: "tanstack" },
  { label: "Next.js 15", value: "nextjs" },
  { label: "Astro", value: "astro" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]

export function ComboboxDemo() {
  return (
    <Field className="w-xs">
      <FieldLabel htmlFor="combobox-basic">Framework</FieldLabel>
      <Combobox items={FRAMEWORKS}>
        <ComboboxInput
          id="combobox-basic"
          placeholder="Search frameworks..."
          showClear
        />
        <ComboboxPopup>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Framework) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Field>
  )
}

export default ComboboxDemo
