import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react"
import { useMemo, useState } from "react"

import { REGISTRY_ITEMS } from "@/registry/registry"
import { siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/ui/core/button"

interface InstallationGuideProps {
  componentSlug: string
  /** @deprecated Auto-derived from registry. Kept for MDX backward compat but ignored. */
  dependencies?: string[]
  /** @deprecated Auto-derived from registry. Kept for MDX backward compat but ignored. */
  fileName?: string
  code?: string
  className?: string
}

export function InstallationGuide({
  componentSlug,
  code,
  className,
}: InstallationGuideProps) {
  const [tab, setTab] = useState<"command" | "manual">("manual")
  const [packageManager, setPackageManager] = useState<
    "pnpm" | "npm" | "yarn" | "bun"
  >("bun")
  const [copiedDep, setCopiedDep] = useState(false)
  const [copiedUtil, setCopiedUtil] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedCli, setCopiedCli] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const registryItem = REGISTRY_ITEMS.find((r) => r.name === componentSlug)
  const dependencies = useMemo(
    () => registryItem?.dependencies ?? [],
    [registryItem]
  )
  const fileName =
    registryItem?.files[0]?.target ?? `components/ui/${componentSlug}.tsx`

  const [commandFormat, setCommandFormat] = useState<"namespace" | "url">(
    "namespace"
  )
  const [copiedConfig, setCopiedConfig] = useState(false)

  const cliTarget =
    commandFormat === "namespace"
      ? `${siteConfig.registry.namespace}/${componentSlug}`
      : `${siteConfig.url}/r/${componentSlug}.json`

  const cliCommand = useMemo(() => {
    switch (packageManager) {
      case "pnpm":
        return `pnpm dlx shadcn@latest add ${cliTarget}`
      case "npm":
        return `npx shadcn@latest add ${cliTarget}`
      case "yarn":
        return `npx shadcn@latest add ${cliTarget}`
      case "bun":
        return `bunx --bun shadcn@latest add ${cliTarget}`
      default:
        return `npx shadcn@latest add ${cliTarget}`
    }
  }, [packageManager, cliTarget])

  const handleCopyConfig = () => {
    const configSnippet = `"${siteConfig.registry.namespace}": "${siteConfig.registry.urlTemplate}"`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(configSnippet)
      setCopiedConfig(true)
      setTimeout(() => setCopiedConfig(false), 2000)
    }
  }

  const depCommand = useMemo(() => {
    const depString = dependencies.join(" ")
    switch (packageManager) {
      case "pnpm":
        return `pnpm add ${depString}`
      case "npm":
        return `npm install ${depString}`
      case "yarn":
        return `yarn add ${depString}`
      case "bun":
        return `bun add ${depString}`
      default:
        return `pnpm add ${depString}`
    }
  }, [packageManager, dependencies])

  const utilCode = `import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}`

  const copyToClipboard = (text: string, setter: (val: boolean) => void) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setter(true)
      setTimeout(() => setter(false), 2000)
    }
  }

  const PM_OPTIONS = ["pnpm", "npm", "yarn", "bun"] as const

  return (
    <div className={cn("my-6 flex w-full flex-col gap-5", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Installation
        </h2>

        {/* Tab Switcher: Command vs Manual */}
        <div className="flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setTab("command")}
            className={cn(
              "h-7 rounded-md px-3 text-xs font-medium",
              tab === "command"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Command
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setTab("manual")}
            className={cn(
              "h-7 rounded-md px-3 text-xs font-medium",
              tab === "manual"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Manual
          </Button>
        </div>
      </div>

      {/* 1. Command Mode */}
      {tab === "command" && (
        <div className="overflow-hidden rounded-xl border border-border/80 bg-card/60 shadow-xs">
          <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-3 py-2">
            <div className="flex items-center gap-1">
              {PM_OPTIONS.map((pm) => (
                <Button
                  key={pm}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPackageManager(pm)}
                  className={cn(
                    "h-6 rounded px-2 text-xs",
                    packageManager === pm
                      ? "bg-accent font-bold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {pm}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-md border border-border/60 bg-background/60 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setCommandFormat("namespace")}
                  className={cn(
                    "cursor-pointer rounded px-1.5 py-0.5 font-medium transition-colors",
                    commandFormat === "namespace"
                      ? "bg-muted font-semibold text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {siteConfig.registry.namespace}
                </button>
                <button
                  type="button"
                  onClick={() => setCommandFormat("url")}
                  className={cn(
                    "cursor-pointer rounded px-1.5 py-0.5 font-medium transition-colors",
                    commandFormat === "url"
                      ? "bg-muted font-semibold text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  URL
                </button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => copyToClipboard(cliCommand, setCopiedCli)}
                className="size-6 text-muted-foreground hover:text-foreground"
              >
                {copiedCli ? (
                  <Check className="size-3.5 text-emerald-400" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
            </div>
          </div>

          <div className="p-4">
            <code className="text-xs break-all text-foreground">
              {cliCommand}
            </code>

            {commandFormat === "namespace" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_var(--color-emerald-500)]" />
                  <span>
                    Requires{" "}
                    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground">
                      {siteConfig.registry.namespace}
                    </code>{" "}
                    in{" "}
                    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground">
                      components.json
                    </code>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyConfig}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] font-medium text-pp-primary hover:underline"
                >
                  {copiedConfig ? (
                    <>
                      <Check className="size-3 text-emerald-400" />
                      <span>Copied config!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" />
                      <span>Copy config</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Manual Stepper Mode */}
      {tab === "manual" && (
        <div className="relative flex flex-col gap-8 pl-8">
          {/* Vertical Connecting Line */}
          <div className="absolute top-3 bottom-4 left-3 w-px bg-border/80" />

          {/* Step 1: Install Dependencies */}
          <div className="relative flex flex-col gap-3">
            <div className="absolute -left-8 flex size-6 items-center justify-center rounded-full border border-border bg-background text-[11px] font-bold text-muted-foreground">
              1
            </div>

            <span className="text-xs font-semibold text-foreground">
              Install the following dependencies
            </span>

            <div className="overflow-hidden rounded-xl border border-border/80 bg-card/60">
              <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-3 py-1.5">
                <div className="flex items-center gap-1">
                  {PM_OPTIONS.map((pm) => (
                    <Button
                      key={pm}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPackageManager(pm)}
                      className={cn(
                        "h-6 rounded px-2 text-xs",
                        packageManager === pm
                          ? "bg-accent font-bold text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {pm}
                    </Button>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => copyToClipboard(depCommand, setCopiedDep)}
                  className="size-6 text-muted-foreground hover:text-foreground"
                >
                  {copiedDep ? (
                    <Check className="size-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>

              <div className="p-3">
                <code className="text-xs break-all text-foreground">
                  {depCommand}
                </code>
              </div>
            </div>
          </div>

          {/* Step 2: Add cn helper */}
          <div className="relative flex flex-col gap-3">
            <div className="absolute -left-8 flex size-6 items-center justify-center rounded-full border border-border bg-background text-[11px] font-bold text-muted-foreground">
              2
            </div>

            <span className="text-xs font-semibold text-foreground">
              Add a cn helper
            </span>

            <div className="overflow-hidden rounded-xl border border-border/80 bg-card/60">
              <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-muted px-1 py-0.5 text-[10px] font-bold text-muted-foreground">
                    TS
                  </span>
                  <span className="text-xs text-muted-foreground">
                    lib/utils.ts
                  </span>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => copyToClipboard(utilCode, setCopiedUtil)}
                  className="size-6 text-muted-foreground hover:text-foreground"
                >
                  {copiedUtil ? (
                    <Check className="size-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>

              <div className="p-3 text-xs text-foreground">
                <pre>
                  <code>{`export { cn } from "@/shared/lib/utils"`}</code>
                </pre>
              </div>
            </div>
          </div>

          {/* Step 3: Copy code into project */}
          {code && (
            <div className="relative flex flex-col gap-3">
              <div className="absolute -left-8 flex size-6 items-center justify-center rounded-full border border-border bg-background text-[11px] font-bold text-muted-foreground">
                3
              </div>

              <span className="text-xs font-semibold text-foreground">
                Copy and paste the following code into your project
              </span>

              <div className="overflow-hidden rounded-xl border border-border/80 bg-card/60">
                <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">⚛</span>
                    <span className="text-xs text-muted-foreground">
                      {fileName}
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => copyToClipboard(code, setCopiedCode)}
                    className="size-6 text-muted-foreground hover:text-foreground"
                  >
                    {copiedCode ? (
                      <Check className="size-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </div>

                <div
                  className={cn(
                    "relative overflow-hidden p-4 text-xs leading-relaxed text-foreground transition-all duration-300",
                    !isExpanded && "max-h-60"
                  )}
                >
                  <pre className="overflow-x-auto">
                    <code>{code}</code>
                  </pre>

                  {!isExpanded && (
                    <div className="absolute inset-x-0 bottom-0 flex h-24 items-end justify-center bg-gradient-to-t from-card to-transparent p-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsExpanded(true)}
                        className="h-7 px-3 text-xs"
                      >
                        <ChevronDown className="size-3" />
                        Expand
                      </Button>
                    </div>
                  )}
                </div>

                {isExpanded && (
                  <div className="flex justify-center border-t border-border/40 p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsExpanded(false)}
                      className="h-7 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <ChevronUp className="size-3" />
                      Collapse
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Final Step: Notice */}
          <div className="relative flex flex-col gap-1">
            <div className="absolute -left-8 flex size-6 items-center justify-center rounded-full border border-border bg-background text-[11px] font-bold text-muted-foreground">
              {code ? 4 : 3}
            </div>

            <span className="text-xs font-semibold text-foreground">
              Update the import paths to match your project setup
            </span>
            <p className="text-xs text-muted-foreground">
              Ensure paths like <code>@/lib/utils</code> align with your
              tsconfig aliases.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
