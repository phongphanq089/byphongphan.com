import { ArrowLeft } from "lucide-react"

import { Button } from "@/registry/ui/button"

import { Daikanoid } from "../components/daikanoid"

export default function NotFound() {
  return (
    <main className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-background text-foreground select-none">
      {/* ── 1. Compact Single-Row Top Bar ── */}
      <header className="relative z-20 flex h-11 shrink-0 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
            404
          </span>
          <span className="h-3 w-px bg-border" aria-hidden="true" />
          <h1 className="text-xs font-medium tracking-tight text-foreground sm:text-sm">
            Page not found
          </h1>
        </div>

        <Button
          variant="ghost"
          size="sm"
          asChild
          className="h-7 gap-1.5 rounded-md px-2.5 font-mono text-xs text-muted-foreground hover:bg-muted/70 hover:text-foreground"
        >
          <a href="/">
            <ArrowLeft className="size-3.5" />
            <span>Back home</span>
          </a>
        </Button>
      </header>

      {/* ── 2. Full-Screen Edge-to-Edge Game Canvas ── */}
      <section className="relative z-10 flex w-full flex-1 overflow-hidden">
        <Daikanoid className="h-full w-full" />
      </section>
    </main>
  )
}
