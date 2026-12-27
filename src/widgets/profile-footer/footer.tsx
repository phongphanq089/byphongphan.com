import { Link } from "@tanstack/react-router"
import { ArrowUp, ArrowUpRight, Globe, Mail } from "lucide-react"

import { BLOCK_CATEGORIES, BLOCKS_DATA } from "@/features/blocks/blocks-data"
import { SHOWCASE_ITEMS } from "@/features/home/section-components/showcase-data"
import { HOOKS_DATA } from "@/features/hooks"
import {
  getRecordByItem,
  getStudioItemHref,
} from "@/features/ui-studio/model/unified-registry.adapter"
import { footerSocials, siteConfig, TELEMETRY_CONFIG } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import UnderlineToBackground from "@/shared/ui/animation/underline-to-background"
import { ExternalLink } from "@/shared/ui/system/external-link"

import { footerNavigation } from "./setting-footer"
import { VietnamHalftoneFooterCanvas } from "./vietnam-halftone"

export type FooterProps = {
  variant?: "editorial" | "default"
}

function SocialIcon({ name }: { name: string }) {
  const key = name.toLowerCase()

  if (key.includes("github")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-3.5 shrink-0"
      >
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    )
  }

  if (key.includes("linkedin")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-3.5 shrink-0"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    )
  }

  if (key.includes("x") || key.includes("twitter")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3 shrink-0">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  }

  if (key.includes("mail") || key.includes("email")) {
    return <Mail className="size-3.5 shrink-0" />
  }

  return <Globe className="size-3.5 shrink-0" />
}

const FEATURED_COMPONENTS = SHOWCASE_ITEMS.slice(0, 12).map((item) => {
  const record = getRecordByItem(item.slug)
  return {
    ...item,
    href: record ? getStudioItemHref(record.item) : `/ui/craft/${item.slug}`,
  }
})
const FEATURED_BLOCKS = BLOCKS_DATA.slice(0, 10)
const FEATURED_HOOKS = HOOKS_DATA.slice(0, 12)

export default function Footer({ variant = "default" }: FooterProps) {
  const isEditorial = variant === "editorial"
  const borderClass = isEditorial ? "editorial-border" : "border-border"
  const mutedClass = isEditorial ? "editorial-muted" : "text-muted-foreground"
  const pillClass = isEditorial
    ? "editorial-pill"
    : "border-border/80 bg-muted/20 text-foreground/90 hover:border-foreground/40 hover:bg-muted/60"
  const outlinePillClass = isEditorial
    ? "editorial-pill-outline"
    : "border-border/50 bg-muted/30 text-muted-foreground/70"
  const underlineTargetBg = isEditorial ? "var(--p-bg)" : "var(--background)"

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer
      className={cn(
        "relative w-full overflow-hidden border-t select-none",
        isEditorial
          ? "editorial-surface editorial-border"
          : "border-border bg-background text-foreground"
      )}
    >
      {/* Full-bleed seamless 4-Column Architectural Directory Grid */}
      <div
        className={cn(
          "relative z-10 grid w-full grid-cols-1 divide-y md:grid-cols-2 md:divide-x xl:grid-cols-4 xl:divide-y-0",
          borderClass
        )}
      >
        {/* ─── COLUMN 1: 01 COMPONENTS ─── */}
        <div className="flex flex-col justify-between pb-6">
          <div>
            <div
              className={cn(
                "flex h-12 items-center justify-between border-b px-6 pt-1",
                borderClass
              )}
            >
              <span
                className={cn(
                  "text-xs font-bold tracking-[0.2em] whitespace-nowrap uppercase",
                  mutedClass
                )}
              >
                01 COMPONENTS
              </span>
              <span
                className={cn(
                  "font-mono text-[10px] tracking-wider whitespace-nowrap uppercase opacity-75",
                  mutedClass
                )}
              >
                {SHOWCASE_ITEMS.length}+ ITEMS
              </span>
            </div>

            <ul className="flex flex-col gap-2.5 px-6 pt-5">
              {FEATURED_COMPONENTS.map((item) => (
                <li key={item.slug} className="flex h-6 items-center">
                  <Link
                    to={item.href}
                    className="group flex w-full items-center justify-between gap-2 text-[13px] transition-colors"
                  >
                    <UnderlineToBackground
                      targetTextColor={underlineTargetBg}
                      className="font-medium whitespace-nowrap transition-opacity group-hover:opacity-100"
                    >
                      {item.title}
                    </UnderlineToBackground>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {item.isNew && (
                        <span
                          className={cn(
                            "inline-flex h-4 items-center justify-center rounded border px-1.5 font-mono text-[8.5px] font-semibold tracking-wider uppercase",
                            pillClass
                          )}
                        >
                          New
                        </span>
                      )}
                      <ArrowUpRight className="size-3 shrink-0 opacity-35 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-6 pt-5">
            <Link
              to="/ui/$collection"
              params={{ collection: "craft" }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:underline"
            >
              <span>All components</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* ─── COLUMN 2: 02 BLOCKS ─── */}
        <div className="flex flex-col justify-between pb-6">
          <div>
            <div
              className={cn(
                "flex h-12 items-center justify-between border-b px-6 pt-1",
                borderClass
              )}
            >
              <span
                className={cn(
                  "text-xs font-bold tracking-[0.2em] whitespace-nowrap uppercase",
                  mutedClass
                )}
              >
                02 BLOCKS
              </span>
              <span
                className={cn(
                  "font-mono text-[10px] tracking-wider whitespace-nowrap uppercase opacity-75",
                  mutedClass
                )}
              >
                {String(BLOCK_CATEGORIES.length).padStart(2, "0")} CATS
              </span>
            </div>

            <ul className="flex flex-col gap-2.5 px-6 pt-5">
              {FEATURED_BLOCKS.map((block) => (
                <li key={block.slug} className="flex h-6 items-center">
                  <Link
                    to="/ui/$collection/$slug"
                    params={{ collection: "blocks", slug: block.slug }}
                    className="group flex w-full items-center justify-between gap-2 text-[13px] transition-colors"
                  >
                    <UnderlineToBackground
                      targetTextColor={underlineTargetBg}
                      className="font-medium whitespace-nowrap transition-opacity group-hover:opacity-100"
                    >
                      {block.title}
                    </UnderlineToBackground>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {block.isNew && (
                        <span
                          className={cn(
                            "inline-flex h-4 items-center justify-center rounded border px-1.5 font-mono text-[8.5px] font-semibold tracking-wider uppercase",
                            pillClass
                          )}
                        >
                          New
                        </span>
                      )}
                      <ArrowUpRight className="size-3 shrink-0 opacity-35 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-6 pt-5">
            <Link
              to="/ui/$collection"
              params={{ collection: "blocks" }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:underline"
            >
              <span>All blocks</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* ─── COLUMN 3: 03 HOOKS ─── */}
        <div className="flex flex-col justify-between pb-6">
          <div>
            <div
              className={cn(
                "flex h-12 items-center justify-between border-b px-6 pt-1",
                borderClass
              )}
            >
              <span
                className={cn(
                  "text-xs font-bold tracking-[0.2em] whitespace-nowrap uppercase",
                  mutedClass
                )}
              >
                03 HOOKS
              </span>
              <span
                className={cn(
                  "font-mono text-[10px] tracking-wider whitespace-nowrap uppercase opacity-75",
                  mutedClass
                )}
              >
                {HOOKS_DATA.length}+ HOOKS
              </span>
            </div>

            <ul className="flex flex-col gap-2.5 px-6 pt-5">
              {FEATURED_HOOKS.map((hook) => (
                <li key={hook.slug} className="flex h-6 items-center">
                  <Link
                    to="/ui/$collection/$slug"
                    params={{ collection: "hooks", slug: hook.slug }}
                    className="group flex w-full items-center justify-between gap-2 font-mono text-[12px] transition-colors"
                  >
                    <UnderlineToBackground
                      targetTextColor={underlineTargetBg}
                      className="font-medium whitespace-nowrap transition-opacity group-hover:opacity-100"
                    >
                      {hook.name}
                    </UnderlineToBackground>
                    <ArrowUpRight className="size-3 shrink-0 opacity-35 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="px-6 pt-5">
            <Link
              to="/ui/$collection"
              params={{ collection: "hooks" }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:underline"
            >
              <span>All hooks</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* ─── COLUMN 4: 04 SITEMAP, CONNECT & TELEMETRY ─── */}
        <div className="flex flex-col justify-between pb-6">
          <div>
            <div
              className={cn(
                "flex h-12 items-center justify-between border-b px-6 pt-1",
                borderClass
              )}
            >
              <span
                className={cn(
                  "text-xs font-bold tracking-[0.2em] whitespace-nowrap uppercase",
                  mutedClass
                )}
              >
                04 SITEMAP &amp; CONNECT
              </span>
              <span
                className={cn(
                  "font-mono text-[10px] tracking-wider whitespace-nowrap uppercase opacity-75",
                  mutedClass
                )}
              >
                CHANNELS
              </span>
            </div>

            {/* Sitemap routes */}
            <ul className="flex flex-col gap-2.5 px-6 pt-5">
              {footerNavigation.map((item) => {
                const isComingSoon = item.badge === "COMING_SOON"
                return (
                  <li key={item.name} className="flex h-6 items-center">
                    <Link
                      to={item.href}
                      className="group flex w-full items-center justify-between gap-3 text-[13px] transition-colors"
                    >
                      <UnderlineToBackground
                        targetTextColor={underlineTargetBg}
                        className={cn(
                          "whitespace-nowrap",
                          isComingSoon
                            ? cn("font-medium", mutedClass)
                            : "font-semibold"
                        )}
                      >
                        {item.name}
                      </UnderlineToBackground>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {item.badge && (
                          <span
                            className={cn(
                              "inline-flex h-4 items-center justify-center rounded border px-1.5 font-mono text-[8.5px] font-semibold tracking-wider whitespace-nowrap uppercase",
                              isComingSoon ? outlinePillClass : pillClass
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                        <ArrowUpRight className="size-3 shrink-0 opacity-35 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>

            {/* Connect & Agent files */}
            <div className="mt-5 flex flex-col gap-4 px-6">
              <div className="flex flex-col gap-2">
                <span
                  className={cn(
                    "font-mono text-[10px] tracking-widest uppercase opacity-75",
                    mutedClass
                  )}
                >
                  Connect
                </span>
                <div className="flex items-center gap-2">
                  {footerSocials.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      title={`${social.name} (${social.handle})`}
                      aria-label={social.name}
                      className={cn(
                        "inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-all hover:scale-105",
                        pillClass
                      )}
                    >
                      <SocialIcon name={social.name} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span
                  className={cn(
                    "font-mono text-[10px] tracking-widest uppercase opacity-75",
                    mutedClass
                  )}
                >
                  For Agents &amp; Repo
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "group inline-flex h-7 items-center gap-1 rounded border px-2 font-mono text-[10.5px] whitespace-nowrap transition-colors",
                      pillClass
                    )}
                  >
                    <span>llms.txt</span>
                    <ArrowUpRight className="size-3 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </a>
                  <a
                    href="/index.md"
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "group inline-flex h-7 items-center gap-1 rounded border px-2 font-mono text-[10.5px] whitespace-nowrap transition-colors",
                      pillClass
                    )}
                  >
                    <span>index.md</span>
                    <ArrowUpRight className="size-3 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </a>
                  <ExternalLink
                    href={siteConfig.repoUrl}
                    className={cn(
                      "group inline-flex h-7 items-center gap-1 rounded border px-2 font-mono text-[10.5px] whitespace-nowrap transition-colors",
                      pillClass
                    )}
                  >
                    <span>Source Code</span>
                    <ArrowUpRight className="size-3 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </ExternalLink>
                </div>
              </div>
            </div>
          </div>

          {/* Telemetry & License Strip */}
          <div
            className={cn(
              "mt-6 flex flex-col gap-2 border-t px-6 pt-4 font-mono text-[10.5px]",
              borderClass,
              mutedClass
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold uppercase">
                BUILD {TELEMETRY_CONFIG.commitHash}
              </span>
              <span className="text-[10px] uppercase opacity-75">
                {TELEMETRY_CONFIG.buildDate}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="uppercase">
                REGISTRY: {TELEMETRY_CONFIG.totalRegistryItems} ITEMS
              </span>
              <span>@byphongphan</span>
            </div>

            <div
              className={cn(
                "flex items-center justify-between gap-2 border-t pt-2",
                borderClass
              )}
            >
              <ExternalLink
                href={siteConfig.githubLicense}
                className="transition-opacity hover:opacity-100"
              >
                <UnderlineToBackground targetTextColor={underlineTargetBg}>
                  MIT LICENSE
                </UnderlineToBackground>
              </ExternalLink>

              <button
                type="button"
                onClick={scrollToTop}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold transition-colors",
                  pillClass
                )}
                title="Scroll to top"
              >
                <span>TOP</span>
                <ArrowUp className="size-2.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Bleed Seamless WebGL2 Quê Hương VN Landscape Stage */}
      <div id="site-footer-landscape" className="w-full">
        <VietnamHalftoneFooterCanvas
          useEditorialTheme={isEditorial}
          dotSize={2}
          wordmark={"Việt Nam"}
          showControls={false}
        />
      </div>
    </footer>
  )
}
