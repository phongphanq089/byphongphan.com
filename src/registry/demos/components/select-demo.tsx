import {
  ActivityIcon,
  CheckIcon,
  ChevronDownIcon,
  LayoutDashboardIcon,
  PlusIcon,
  ScanIcon,
  SettingsIcon,
  ShieldIcon,
} from "lucide-react"
import { useState } from "react"

import { Button } from "@/registry/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/registry/ui/command"
import { Field, FieldError, FieldLabel } from "@/registry/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"
import { cn } from "@/shared/lib/utils"

const ICON_ITEMS = [
  {
    label: "Select an option",
    value: "none",
    icon: <ScanIcon className="size-4 text-muted-foreground" />,
  },
  {
    label: "Dashboard",
    value: "dashboard",
    icon: <LayoutDashboardIcon className="size-4 text-muted-foreground" />,
  },
  {
    label: "Activity",
    value: "activity",
    icon: <ActivityIcon className="size-4 text-muted-foreground" />,
  },
  {
    label: "Security",
    value: "security",
    icon: <ShieldIcon className="size-4 text-muted-foreground" />,
  },
  {
    label: "Settings",
    value: "settings",
    icon: <SettingsIcon className="size-4 text-muted-foreground" />,
  },
] as const

const COUNTRIES = [
  {
    continent: "America",
    items: [
      { flag: "🇺🇸", label: "United States", value: "1" },
      { flag: "🇨🇦", label: "Canada", value: "2" },
      { flag: "🇲🇽", label: "Mexico", value: "3" },
    ],
  },
  {
    continent: "Asia",
    items: [
      { flag: "🇻🇳", label: "Vietnam", value: "4" },
      { flag: "🇯🇵", label: "Japan", value: "5" },
      { flag: "🇸🇬", label: "Singapore", value: "6" },
    ],
  },
  {
    continent: "Europe",
    items: [
      { flag: "🇬🇧", label: "United Kingdom", value: "7" },
      { flag: "🇫🇷", label: "France", value: "8" },
      { flag: "🇩🇪", label: "Germany", value: "9" },
    ],
  },
] as const

const STATUS_ITEMS = [
  {
    value: "operational",
    label: "Operational",
    dotClass: "bg-emerald-500",
  },
  {
    value: "degraded",
    label: "Degraded Performance",
    dotClass: "bg-amber-500",
  },
  {
    value: "maintenance",
    label: "Scheduled Maintenance",
    dotClass: "bg-sky-500",
  },
  {
    value: "outage",
    label: "Major Outage",
    dotClass: "bg-red-500",
  },
] as const

const ORGANIZATIONS = [
  { label: "coss.com", value: "coss" },
  { label: "Cruip", value: "cruip" },
] as const

const SIZES = [
  { size: "sm", label: "Small (sm)" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large (lg)" },
] as const

export function SelectDemo() {
  const [status, setStatus] = useState<string>("operational")
  const [orgOpen, setOrgOpen] = useState(false)
  const [orgValue, setOrgValue] = useState<string>("coss")

  const activeStatus =
    STATUS_ITEMS.find((item) => item.value === status) ?? STATUS_ITEMS[0]

  return (
    <div className="flex w-full max-w-4xl flex-col gap-6 p-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Default / Placeholder */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-basic">With Placeholder</FieldLabel>
          <Select>
            <SelectTrigger id="select-demo-basic" className="w-full">
              <SelectValue placeholder="Select framework" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="react">React 19</SelectItem>
              <SelectItem value="nextjs">Next.js 15</SelectItem>
              <SelectItem value="tanstack">TanStack Start</SelectItem>
              <SelectItem value="astro">Astro</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        {/* With Icon */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-icon">With Icon</FieldLabel>
          <Select>
            <SelectTrigger
              id="select-demo-icon"
              className="w-full [&>span]:flex [&>span]:items-center [&>span]:gap-2 [&>span_svg]:shrink-0 [&>span_svg]:text-muted-foreground/80"
            >
              <SelectValue placeholder="Select destination" />
            </SelectTrigger>
            <SelectContent className="[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2 [&_*[role=option]>span]:flex [&_*[role=option]>span]:items-center [&_*[role=option]>span]:gap-2 [&_*[role=option]>span>svg]:shrink-0 [&_*[role=option]>span>svg]:text-muted-foreground/80">
              {ICON_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {/* With Helper Text */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-helper">With Helper Text</FieldLabel>
          <Select defaultValue="react">
            <SelectTrigger id="select-demo-helper" className="w-full">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="react">React</SelectItem>
              <SelectItem value="svelte">Svelte</SelectItem>
              <SelectItem value="solid">Solid</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-[11px] text-muted-foreground">
            Tell us your favorite UI framework
          </span>
        </Field>

        {/* Option Groups */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-group">Option Groups</FieldLabel>
          <Select defaultValue="1">
            <SelectTrigger id="select-demo-group" className="w-full">
              <SelectValue placeholder="Select framework" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectGroupLabel>Frontend</SelectGroupLabel>
                <SelectItem value="1">React</SelectItem>
                <SelectItem value="2">Vue</SelectItem>
                <SelectItem value="3">Angular</SelectItem>
              </SelectGroup>
              <SelectGroup>
                <SelectGroupLabel>Backend</SelectGroupLabel>
                <SelectItem value="4">Node.js</SelectItem>
                <SelectItem value="5">Python</SelectItem>
                <SelectItem value="6">Go</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        {/* Options with Flags */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-flags">With Flags</FieldLabel>
          <Select defaultValue="4">
            <SelectTrigger
              id="select-demo-flags"
              className="w-full [&>span]:flex [&>span]:items-center [&>span]:gap-2 [&>span_svg]:shrink-0 [&>span_svg]:text-muted-foreground/80"
            >
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent className="[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2 [&_*[role=option]>span]:flex [&_*[role=option]>span]:items-center [&_*[role=option]>span]:gap-2 [&_*[role=option]>span>svg]:shrink-0 [&_*[role=option]>span>svg]:text-muted-foreground/80">
              {COUNTRIES.map((continent) => (
                <SelectGroup key={continent.continent}>
                  <SelectGroupLabel className="ps-2">
                    {continent.continent}
                  </SelectGroupLabel>
                  {continent.items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      <span className="rounded bg-accent p-1 text-base leading-none">
                        {item.flag}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {/* Colored Border */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-colored">Colored Border</FieldLabel>
          <Select defaultValue="react">
            <SelectTrigger
              id="select-demo-colored"
              className="w-full border-pp-primary/70 hover:border-pp-primary focus-visible:outline-pp-primary/60 dark:border-pp-primary/70 dark:hover:border-pp-primary"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="react">React</SelectItem>
              <SelectItem value="vue">Vue</SelectItem>
              <SelectItem value="angular">Angular</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        {/* Status Select */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-status">Status Select</FieldLabel>
          <Select
            value={status}
            onValueChange={(val) => {
              if (val) setStatus(val)
            }}
          >
            <SelectTrigger
              id="select-demo-status"
              className="w-full"
              aria-label="Service status"
            >
              <SelectValue>
                <span className="flex items-center gap-2 truncate">
                  <span
                    className={`size-2 shrink-0 rounded-full ${activeStatus.dotClass}`}
                  />
                  <span className="truncate">{activeStatus.label}</span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {STATUS_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  <span
                    className={`size-2 shrink-0 rounded-full ${item.dotClass}`}
                  />
                  <span className="truncate">{item.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {/* Error State */}
        <Field className="w-full" data-invalid>
          <FieldLabel htmlFor="select-demo-invalid">Error State</FieldLabel>
          <Select defaultValue="invalid-item">
            <SelectTrigger
              id="select-demo-invalid"
              className="w-full border-destructive/80 text-destructive focus:ring-destructive/30"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="invalid-item">React</SelectItem>
              <SelectItem value="valid-item">TypeScript</SelectItem>
            </SelectContent>
          </Select>
          <FieldError errors={[{ message: "Please select a valid option." }]} />
        </Field>

        {/* Search & Action */}
        <Field className="w-full">
          <FieldLabel htmlFor="select-demo-search">Search & Action</FieldLabel>
          <Popover onOpenChange={setOrgOpen} open={orgOpen}>
            <PopoverTrigger>
              <Button
                aria-expanded={orgOpen}
                className="w-full justify-between border-input bg-background px-3 font-normal outline-offset-0 outline-none hover:bg-background focus-visible:outline-[3px]"
                id="select-demo-search"
                role="combobox"
                variant="outline"
              >
                <span
                  className={cn(
                    "truncate",
                    !orgValue && "text-muted-foreground"
                  )}
                >
                  {orgValue
                    ? ORGANIZATIONS.find(
                        (organization) => organization.value === orgValue
                      )?.label
                    : "Select organization"}
                </span>
                <ChevronDownIcon
                  aria-hidden="true"
                  className="shrink-0 text-muted-foreground/80"
                  size={16}
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-full min-w-[var(--anchor-width,var(--radix-popper-anchor-width))] border-input p-0"
            >
              <Command>
                <CommandInput placeholder="Find organization" />
                <CommandList>
                  <CommandEmpty>No organization found.</CommandEmpty>
                  <CommandGroup>
                    {ORGANIZATIONS.map((organization) => (
                      <CommandItem
                        key={organization.value}
                        onSelect={(currentValue) => {
                          setOrgValue(
                            currentValue === orgValue ? "" : currentValue
                          )
                          setOrgOpen(false)
                        }}
                        value={organization.value}
                      >
                        {organization.label}
                        {orgValue === organization.value && (
                          <CheckIcon className="ml-auto" size={16} />
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandSeparator />
                  <CommandGroup>
                    <Button
                      className="w-full justify-start font-normal"
                      variant="ghost"
                    >
                      <PlusIcon
                        aria-hidden="true"
                        className="-ms-2 opacity-60"
                        size={16}
                      />
                      New organization
                    </Button>
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </Field>
      </div>

      {/* Sizes */}
      <div className="border-t border-border/60 pt-5">
        <span className="mb-3 block font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Sizes
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SIZES.map(({ size, label }) => (
            <Field key={size} className="w-full">
              <FieldLabel htmlFor={`select-size-${size}`}>{label}</FieldLabel>
              <Select defaultValue="react">
                <SelectTrigger
                  id={`select-size-${size}`}
                  size={size}
                  className="w-full"
                >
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
      </div>
    </div>
  )
}

export default SelectDemo
