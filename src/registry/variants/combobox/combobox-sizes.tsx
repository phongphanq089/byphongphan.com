import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/ui/combobox"
import { Field, FieldLabel } from "@/registry/ui/field"

const MODELS = [
  { label: "Claude Sonnet", value: "sonnet" },
  { label: "Claude Opus", value: "opus" },
  { label: "Gemini Pro", value: "gemini" },
]

const SIZES = [
  { size: "sm", label: "Small (sm)" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large (lg)" },
] as const

export function ComboboxSizes() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4 p-6">
      {SIZES.map(({ size, label }) => (
        <Field key={size}>
          <FieldLabel htmlFor={`combobox-size-${size}`}>{label}</FieldLabel>
          <Combobox items={MODELS} defaultValue={MODELS[0]}>
            <ComboboxInput
              id={`combobox-size-${size}`}
              size={size}
              placeholder="Select model..."
              showClear
            />
            <ComboboxPopup>
              <ComboboxEmpty>No model found.</ComboboxEmpty>
              <ComboboxList>
                {(item: (typeof MODELS)[number]) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </Field>
      ))}
    </div>
  )
}

export default ComboboxSizes
