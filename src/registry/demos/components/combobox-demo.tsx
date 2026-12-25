import {
  ChevronsUpDown,
  Code2,
  Globe,
  Search,
  Settings,
  Shield,
  Sparkles,
} from "lucide-react"
import * as React from "react"

import { Button } from "@/registry/ui/button"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
} from "@/registry/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/registry/ui/field"
import { SelectButton } from "@/registry/ui/select"

interface Option {
  label: string
  value: string
}

interface OptionGroup {
  value: string
  items: Option[]
}

const FRAMEWORKS: Option[] = [
  { label: "React 19", value: "react" },
  { label: "TanStack Start", value: "tanstack" },
  { label: "Next.js 15", value: "nextjs" },
  { label: "Astro", value: "astro" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]

const TAGS: Option[] = [
  { label: "TypeScript", value: "typescript" },
  { label: "React", value: "react" },
  { label: "Tailwind CSS", value: "tailwind" },
  { label: "Base UI", value: "base-ui" },
  { label: "TanStack", value: "tanstack" },
  { label: "Node.js", value: "nodejs" },
]

const GROUPS: OptionGroup[] = [
  {
    value: "Frontend",
    items: [
      { label: "React 19", value: "react" },
      { label: "TanStack Router", value: "tanstack-router" },
      { label: "Tailwind CSS", value: "tailwind" },
    ],
  },
  {
    value: "Backend & Data",
    items: [
      { label: "Node.js", value: "nodejs" },
      { label: "PostgreSQL", value: "postgres" },
      { label: "Drizzle ORM", value: "drizzle" },
    ],
  },
  {
    value: "Deployment",
    items: [
      { label: "Netlify Edge", value: "netlify" },
      { label: "Cloudflare Workers", value: "cloudflare" },
    ],
  },
]

const COMMANDS = [
  {
    label: "Edge Network",
    value: "edge",
    icon: <Globe className="size-4 text-muted-foreground" />,
  },
  {
    label: "Components API",
    value: "api",
    icon: <Code2 className="size-4 text-muted-foreground" />,
  },
  {
    label: "AI Assistant",
    value: "ai",
    icon: <Sparkles className="size-4 text-muted-foreground" />,
  },
  {
    label: "Access Control",
    value: "security",
    icon: <Shield className="size-4 text-muted-foreground" />,
  },
  {
    label: "Workspace Settings",
    value: "settings",
    icon: <Settings className="size-4 text-muted-foreground" />,
  },
]

const COUNTRIES: Option[] = [
  { label: "Vietnam", value: "vn" },
  { label: "United States", value: "us" },
  { label: "Japan", value: "jp" },
  { label: "Singapore", value: "sg" },
  { label: "Germany", value: "de" },
  { label: "United Kingdom", value: "uk" },
]

const REGIONS: Option[] = [
  { label: "Singapore (sin1)", value: "sin1" },
  { label: "Tokyo (hnd1)", value: "hnd1" },
  { label: "Frankfurt (fra1)", value: "fra1" },
  { label: "US East (iad1)", value: "iad1" },
  { label: "US West (sfo1)", value: "sfo1" },
  { label: "Sydney (syd1)", value: "syd1" },
]

const MODELS: Option[] = [
  { label: "Claude Sonnet", value: "sonnet" },
  { label: "Claude Opus", value: "opus" },
  { label: "Gemini Pro", value: "gemini" },
]

const SIZES = [
  { size: "sm", label: "Small (sm)" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large (lg)" },
] as const

export function ComboboxDemo() {
  const [selectedTags, setSelectedTags] = React.useState<Option[]>([
    TAGS[0],
    TAGS[1],
  ])

  return (
    <div className="flex w-full max-w-3xl flex-col gap-6 p-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Basic */}
        <Field className="w-full">
          <FieldLabel htmlFor="combobox-demo-basic">Basic</FieldLabel>
          <Combobox items={FRAMEWORKS}>
            <ComboboxInput
              id="combobox-demo-basic"
              placeholder="Search frameworks..."
              showClear
            />
            <ComboboxPopup>
              <ComboboxEmpty>No framework found.</ComboboxEmpty>
              <ComboboxList>
                {(item: Option) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </Field>

        {/* Grouped Options */}
        <Field className="w-full">
          <FieldLabel htmlFor="combobox-demo-grouped">
            Grouped Options
          </FieldLabel>
          <Combobox items={GROUPS}>
            <ComboboxInput
              id="combobox-demo-grouped"
              placeholder="Search stack..."
              showClear
            />
            <ComboboxPopup>
              <ComboboxEmpty>No results found.</ComboboxEmpty>
              <ComboboxList>
                {(group: OptionGroup, index: number) => (
                  <React.Fragment key={group.value}>
                    {index > 0 ? <ComboboxSeparator /> : null}
                    <ComboboxGroup items={group.items}>
                      <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                      <ComboboxCollection>
                        {(item: Option) => (
                          <ComboboxItem key={item.value} value={item}>
                            {item.label}
                          </ComboboxItem>
                        )}
                      </ComboboxCollection>
                    </ComboboxGroup>
                  </React.Fragment>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </Field>

        {/* With Icons & Addon */}
        <Field className="w-full">
          <FieldLabel htmlFor="combobox-demo-icons">
            With Icons & Addon
          </FieldLabel>
          <Combobox items={COMMANDS}>
            <ComboboxInput
              id="combobox-demo-icons"
              placeholder="Search destination..."
              startAddon={<Search />}
              showClear
            />
            <ComboboxPopup>
              <ComboboxEmpty>No matching destination.</ComboboxEmpty>
              <ComboboxList>
                {(item: (typeof COMMANDS)[number]) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </Field>

        {/* Input Inside Popup */}
        <Field className="w-full">
          <FieldLabel>Input Inside Popup</FieldLabel>
          <Combobox items={COUNTRIES} defaultValue={COUNTRIES[0]}>
            <ComboboxTrigger
              render={
                <Button variant="outline" className="w-full justify-between">
                  <ComboboxValue>
                    {(item: Option | null) =>
                      item ? item.label : "Select a country"
                    }
                  </ComboboxValue>
                  <ChevronsUpDown className="size-4 opacity-60" />
                </Button>
              }
            />
            <ComboboxPopup>
              <div className="border-b border-border/60 p-1.5">
                <ComboboxInput
                  placeholder="Search countries..."
                  showTrigger={false}
                  showClear
                  startAddon={<Search />}
                />
              </div>
              <ComboboxEmpty>No country found.</ComboboxEmpty>
              <ComboboxList>
                {(item: Option) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </Field>

        {/* Select-like Button */}
        <Field className="w-full">
          <FieldLabel>Select Button Trigger</FieldLabel>
          <Combobox items={FRAMEWORKS}>
            <ComboboxTrigger
              render={
                <SelectButton className="w-full">
                  <ComboboxValue>
                    {(item: Option | null) =>
                      item ? (
                        item.label
                      ) : (
                        <span className="text-muted-foreground/72">
                          Select a framework
                        </span>
                      )
                    }
                  </ComboboxValue>
                </SelectButton>
              }
            />
            <ComboboxPopup>
              <div className="border-b border-border/60 p-1.5">
                <ComboboxInput
                  placeholder="Filter frameworks..."
                  showTrigger={false}
                  showClear
                  startAddon={<Search />}
                />
              </div>
              <ComboboxEmpty>No framework found.</ComboboxEmpty>
              <ComboboxList>
                {(item: Option) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
        </Field>

        {/* Responsive Mobile Drawer */}
        <Field className="w-full">
          <FieldLabel>Responsive Mobile Drawer</FieldLabel>
          <Combobox
            items={REGIONS}
            defaultValue={REGIONS[0]}
            mobileDrawer
            drawerTitle="Select Region"
          >
            <ComboboxTrigger
              render={
                <Button variant="outline" className="w-full justify-between">
                  <ComboboxValue>
                    {(item: Option | null) =>
                      item ? item.label : "Select a region"
                    }
                  </ComboboxValue>
                  <ChevronsUpDown className="size-4 opacity-60" />
                </Button>
              }
            />
            <ComboboxPopup>
              <div className="border-b border-border/60 p-1.5">
                <ComboboxInput
                  placeholder="Search regions..."
                  showTrigger={false}
                  showClear
                  startAddon={<Search />}
                />
              </div>
              <ComboboxEmpty>No region found.</ComboboxEmpty>
              <ComboboxList>
                {(item: Option) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </Combobox>
          <FieldDescription>
            Switches to a bottom Drawer below 640px.
          </FieldDescription>
        </Field>
      </div>

      {/* Multiple Chips */}
      <Field className="w-full">
        <FieldLabel htmlFor="combobox-demo-chips">Multiple Chips</FieldLabel>
        <Combobox
          multiple
          items={TAGS}
          value={selectedTags}
          onValueChange={setSelectedTags}
        >
          <ComboboxChips>
            <ComboboxValue>
              {(items: Option[]) => (
                <>
                  {items.map((item) => (
                    <ComboboxChip key={item.value} aria-label={item.label}>
                      {item.label}
                    </ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    id="combobox-demo-chips"
                    placeholder={items.length === 0 ? "Add tags..." : ""}
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxPopup>
            <ComboboxEmpty>No matching tags.</ComboboxEmpty>
            <ComboboxList>
              {(item: Option) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
        <FieldDescription>
          Select multiple tags or press Backspace to remove the last chip.
        </FieldDescription>
      </Field>

      {/* Sizes */}
      <div className="border-t border-border/60 pt-5">
        <span className="mb-3 block font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Sizes
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SIZES.map(({ size, label }) => (
            <Field key={size} className="w-full">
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
                    {(item: Option) => (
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
      </div>
    </div>
  )
}

export default ComboboxDemo
