import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  CopyIcon,
  MinusIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from "@phosphor-icons/react"
import { ChevronUpIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useMemo, useState } from "react"

import { ElasticSlider } from "@/registry/animated/elastic-slider"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverPopup, PopoverTrigger } from "@/registry/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"
import { Switch } from "@/registry/ui/switch"
import { useCopyToClipboard } from "@/shared/hooks/use-copy-to-clipboard"
import { cn } from "@/shared/lib/utils"
import { Kbd } from "@/shared/ui/core/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/core/tooltip"

import { formatSettingsAsJsx } from "../model/component-settings"
import type {
  StudioComponentSettingsConfig,
  StudioControlOption,
  StudioControlSchema,
  StudioControlValue,
} from "../model/types"
import { DockActionPill } from "./studio-dock-pill"

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 30,
  mass: 0.7,
}

interface StudioPropsCustomizerProps {
  controls: StudioControlSchema[]
  settingsConfig?: StudioComponentSettingsConfig
  values: Record<string, StudioControlValue>
  onChange: (key: string, value: StudioControlValue) => void
  onReset: () => void
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  variant?: "header" | "dock"
  className?: string
}

function normalizeOptions(
  options: StudioControlSchema["options"]
): StudioControlOption[] {
  return (options ?? []).map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  )
}

function groupControls(
  controls: readonly StudioControlSchema[]
): { title: string; items: StudioControlSchema[] }[] {
  const groups = new Map<string, StudioControlSchema[]>()

  for (const control of controls) {
    const groupTitle = control.group ?? "General"
    const bucket = groups.get(groupTitle)
    if (bucket) {
      bucket.push(control)
    } else {
      groups.set(groupTitle, [control])
    }
  }

  return Array.from(groups, ([title, items]) => ({ title, items }))
}

/**
 * Schema-driven "Customize" settings popover using standard Base UI / Shadcn
 * primitives (`Popover`, `Switch`, `Select`, `RadioGroup`, `Button`).
 * Automatically renders whenever a component defines a settings schema.
 */
export function StudioPropsCustomizer({
  controls,
  settingsConfig,
  values,
  onChange,
  onReset,
  side = "bottom",
  align = "end",
  variant = "header",
  className,
}: StudioPropsCustomizerProps) {
  const [open, setOpen] = useState(false)
  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<string, boolean>
  >({})
  const { isCopied, copy } = useCopyToClipboard()

  const groups = useMemo(() => groupControls(controls), [controls])

  const hasModifiedValues = useMemo(
    () =>
      controls.some(
        (control) =>
          values[control.key] !== undefined &&
          values[control.key] !== control.default
      ),
    [controls, values]
  )

  if (controls.length === 0) return null

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }))
  }

  const handleCopyCode = () => {
    const snippet = settingsConfig?.formatCode
      ? settingsConfig.formatCode(values)
      : formatSettingsAsJsx(
          settingsConfig?.componentName ?? "Component",
          controls,
          values
        )
    void copy(snippet)
  }

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        {variant === "dock" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger
                render={
                  <DockActionPill
                    icon={
                      <SlidersHorizontalIcon size={16} aria-hidden="true" />
                    }
                    label="Customize"
                    active={open}
                    dot={hasModifiedValues}
                    aria-label="Customize component settings"
                  />
                }
              />
            </TooltipTrigger>
            {!open ? (
              <TooltipContent side="top" className="text-[11px]">
                Customize
              </TooltipContent>
            ) : null}
          </Tooltip>
        ) : (
          <PopoverTrigger
            render={
              <motion.button
                layout
                type="button"
                aria-label="Customize component settings"
                whileHover={open ? undefined : { scale: 1.045 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING}
                className={cn(
                  "relative flex h-9 shrink-0 cursor-pointer items-center justify-start overflow-hidden rounded-md border pl-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border-white/5",
                  open
                    ? "gap-2 bg-muted pr-3.5 shadow-[0_7px_18px_rgba(32,32,36,0.14),0_1px_2px_rgba(32,32,36,0.08),inset_0_2px_0_rgba(255,255,255,0.98)] dark:bg-[#29292C] dark:shadow-[0_7px_18px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.06),inset_0_2px_0_rgba(255,255,255,0.18)]"
                    : "gap-1.5 bg-muted pr-3 shadow-[0_3px_9px_rgba(32,32,36,0.09),0_1px_1px_rgba(32,32,36,0.06),inset_0_2px_0_rgba(255,255,255,0.92)] dark:bg-[#202023] dark:shadow-[0_3px_9px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.035),inset_0_2px_0_rgba(255,255,255,0.15)]"
                )}
              >
                <span className="flex shrink-0 items-center justify-center text-[#161618] dark:text-[#F3F3F4]">
                  <SlidersHorizontalIcon size={15} aria-hidden="true" />
                </span>
                <AnimatePresence initial={false}>
                  <motion.span
                    layout
                    className="hidden text-xs font-semibold whitespace-nowrap text-[#161618] sm:inline dark:text-[#F3F3F4]"
                  >
                    Customize
                  </motion.span>
                </AnimatePresence>
                {hasModifiedValues && (
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-pp-secondary"
                  />
                )}
              </motion.button>
            }
          />
        )}

        <PopoverPopup
          side={side}
          align={align}
          sideOffset={12}
          className="w-[calc(100vw-1.5rem)] max-w-[400px] rounded-2xl border border-border/80 bg-accent p-0 shadow-2xl before:hidden sm:w-[380px] [&_[data-slot=popover-viewport]]:p-0 [&_[data-slot=popover-viewport]]:[--viewport-inline-padding:0px]"
        >
          <div className="flex w-full flex-col px-2">
            {/* Top Header Bar (matches CommandInput slot) */}
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontalIcon
                  size={15}
                  className="text-muted-foreground"
                  aria-hidden="true"
                />
                <h3 className="text-xs font-semibold tracking-tight text-foreground">
                  Customize
                </h3>
              </div>

              {hasModifiedValues && (
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={onReset}
                  aria-label="Reset settings"
                  className="h-6 gap-1 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  <ArrowCounterClockwiseIcon size={12} aria-hidden="true" />
                  <span>Reset</span>
                </Button>
              )}
            </div>

            {/* Inner Elevated Card (matches CommandList) */}
            <div className="no-scrollbar max-h-[min(56vh,420px)] overflow-y-auto rounded-xl border border-border/40 bg-background p-1.5">
              {groups.map((group, groupIdx) => {
                const isCollapsed = Boolean(collapsedGroups[group.title])
                return (
                  <div key={group.title}>
                    {groupIdx > 0 && (
                      <div className="my-1.5 h-px bg-border/60" />
                    )}
                    <section className="py-0.5">
                      <button
                        type="button"
                        aria-expanded={!isCollapsed}
                        onClick={() => toggleGroup(group.title)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium tracking-wider text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>{group.title}</span>
                        <ChevronUpIcon
                          className={cn(
                            "size-3.5 text-muted-foreground transition-transform duration-200",
                            isCollapsed && "rotate-180"
                          )}
                          aria-hidden="true"
                        />
                      </button>

                      {!isCollapsed && (
                        <div className="mt-0.5 flex flex-col gap-0.5">
                          {group.items.map((control) => (
                            <ControlRow
                              key={control.key}
                              control={control}
                              value={values[control.key] ?? control.default}
                              onChange={onChange}
                            />
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                )
              })}
            </div>

            {/* Bottom Footer (matches CommandMenu footer) */}
            <div className="flex items-center justify-between px-3 py-2.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="text-[11px]">Your settings, as code</span>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md text-[11px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{isCopied ? "Copied" : "Copy code"}</span>
                <Kbd className="flex h-5 w-5 items-center justify-center p-0 text-[10px]">
                  {isCopied ? (
                    <CheckIcon
                      size={11}
                      className="text-emerald-500"
                      aria-hidden="true"
                    />
                  ) : (
                    <CopyIcon size={11} aria-hidden="true" />
                  )}
                </Kbd>
              </button>
            </div>
          </div>
        </PopoverPopup>
      </Popover>
    </div>
  )
}

interface ControlRowProps {
  control: StudioControlSchema
  value: StudioControlValue
  onChange: (key: string, value: StudioControlValue) => void
}

function ControlRow({ control, value, onChange }: ControlRowProps) {
  const options = normalizeOptions(control.options)

  if (control.type === "slider") {
    return (
      <div className="px-1.5 py-1">
        <ElasticSlider
          size="sm"
          label={control.label}
          min={control.min ?? 0}
          max={control.max ?? 100}
          step={control.step ?? 1}
          value={Number(value)}
          onValueChange={(next) => onChange(control.key, next)}
          formatValue={
            control.unit ? (val) => `${val}${control.unit}` : undefined
          }
          wrapperClassName="w-full"
        />
      </div>
    )
  }

  const isStacked = control.type === "radio" && options.length >= 3

  return (
    <div
      className={cn(
        "rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/60",
        isStacked
          ? "flex flex-col gap-2"
          : "flex items-center justify-between gap-2.5"
      )}
    >
      <span className="truncate text-xs font-medium text-foreground/85">
        {control.label}
      </span>
      <ControlInput control={control} value={value} onChange={onChange} />
    </div>
  )
}

function ControlInput({ control, value, onChange }: ControlRowProps) {
  const options = normalizeOptions(control.options)

  switch (control.type) {
    case "boolean":
      return (
        <Switch
          size="sm"
          checked={Boolean(value)}
          onCheckedChange={(checked) => onChange(control.key, checked)}
          aria-label={control.label}
        />
      )

    case "radio":
      return (
        <RadioGroupPrimitive
          value={String(value)}
          onValueChange={(next) => {
            if (typeof next === "string") onChange(control.key, next)
          }}
          aria-label={control.label}
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5"
        >
          {options.map((opt) => (
            <label
              key={opt.value}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground/85 select-none"
            >
              <RadioPrimitive.Root
                value={opt.value}
                className="flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-background transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring data-[checked]:border-primary data-[checked]:bg-primary"
              >
                <RadioPrimitive.Indicator className="size-1.5 rounded-full bg-primary-foreground" />
              </RadioPrimitive.Root>
              <span>{opt.label}</span>
            </label>
          ))}
        </RadioGroupPrimitive>
      )

    case "segmented":
      return (
        <div
          role="group"
          aria-label={control.label}
          className="flex flex-wrap items-center justify-end gap-1"
        >
          {options.map((opt) => {
            const isActive = String(value) === opt.value
            return (
              <Button
                key={opt.value}
                type="button"
                size="xs"
                variant={isActive ? "secondary" : "ghost"}
                aria-pressed={isActive}
                onClick={() => onChange(control.key, opt.value)}
                className="text-[11px]"
              >
                {opt.label}
              </Button>
            )
          })}
        </div>
      )

    case "select":
      return (
        <Select
          value={String(value)}
          onValueChange={(next) => {
            if (next) onChange(control.key, next)
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label={control.label}
            className="h-7 w-[200px] text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" className="min-w-36 text-xs">
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-xs">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )

    case "number": {
      const min = control.min ?? 0
      const max = control.max ?? 100
      const step = control.step ?? 1
      const numValue = Number(value)
      return (
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon-xs"
            variant="outline"
            disabled={numValue <= min}
            onClick={() =>
              onChange(control.key, Math.max(min, numValue - step))
            }
            aria-label={`Decrease ${control.label}`}
            className="rounded-full"
          >
            <MinusIcon size={11} aria-hidden="true" />
          </Button>
          <span className="min-w-6 text-center font-mono text-xs font-semibold tabular-nums">
            {numValue}
            {control.unit ?? ""}
          </span>
          <Button
            type="button"
            size="icon-xs"
            variant="outline"
            disabled={numValue >= max}
            onClick={() =>
              onChange(control.key, Math.min(max, numValue + step))
            }
            aria-label={`Increase ${control.label}`}
            className="rounded-full"
          >
            <PlusIcon size={11} aria-hidden="true" />
          </Button>
        </div>
      )
    }

    case "slider":
      return (
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={control.min ?? 0}
            max={control.max ?? 100}
            step={control.step ?? 1}
            value={Number(value)}
            aria-label={control.label}
            onChange={(event) =>
              onChange(control.key, event.target.valueAsNumber)
            }
            className="h-1.5 flex-1 cursor-pointer accent-primary"
          />
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {Number(value)}
            {control.unit ?? ""}
          </span>
        </div>
      )

    case "color":
      return (
        <input
          type="color"
          value={String(value)}
          aria-label={control.label}
          onChange={(event) => onChange(control.key, event.target.value)}
          className="h-6 w-10 cursor-pointer rounded-md border border-border/70 bg-transparent p-0.5"
        />
      )

    case "text":
    default:
      return (
        <input
          type="text"
          value={String(value)}
          placeholder={control.placeholder}
          aria-label={control.label}
          onChange={(event) => onChange(control.key, event.target.value)}
          className="h-7 w-36 rounded-lg border border-input bg-background px-2 text-right text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      )
  }
}
