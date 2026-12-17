import { useRef } from "react"

import { AboutLotusPond } from "./components/about-lotus-pond"

export type EditorialAboutSectionProps = {
  className?: string
}

export function EditorialAboutSection({
  className,
}: EditorialAboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)

  return (
    <section
      id="about-story"
      ref={sectionRef}
      className={`editorial-border relative overflow-hidden border-b px-5 pt-7 pb-6 ${className ?? ""}`}
    >
      <div className="relative z-10 space-y-4">
        <div className="editorial-muted flex items-center justify-between text-[11px] tracking-[0.12em] uppercase">
          <span className="font-semibold" style={{ color: "var(--p-fg)" }}>
            About
          </span>
          <span>Ninh Hoà, Khánh Hoà • 12.49°N, 109.13°E</span>
        </div>

        <div className="fluid-body space-y-3.5 tracking-[-0.005em]">
          <p className="fluid-lead font-medium">
            I’m a frontend engineer based in Viet Nam, by way of Ninh Hoà, Khánh
            Hoà.
          </p>

          <p className="editorial-muted">
            Growing up in a quiet countryside town surrounded by rice fields and
            mountains, I learned to make sense of things by taking them apart
            and rebuilding them — tinkering with old computers, flying handmade
            kites in the afternoon wind, and staying up late figuring out how
            websites moved and responded. Everything on the web is designed, and
            I’ve never stopped noticing the gap between something merely
            assembled and something genuinely built.
          </p>

          <p className="editorial-muted">
            That instinct became my craft. With a solid fullstack foundation
            across React, TypeScript, and TanStack, I approach interfaces as one
            unified system — where visual hierarchy, tactile motion, and clean
            architecture are a single decision rather than separate handoffs.
          </p>

          <p className="editorial-muted">
            Lately I’ve been building{" "}
            <strong className="font-medium" style={{ color: "var(--p-fg)" }}>
              @byphongphan
            </strong>{" "}
            — an open-source collection of clean components, production blocks,
            composable hooks, and an MCP registry designed for both design
            engineers and AI coding workflows.
          </p>

          <p className="editorial-muted">
            I believe software is one of the quiet levers shaping how people
            feel every day, so I try to earn every pixel.{" "}
            <span style={{ color: "var(--p-fg)" }}>
              Find the craft, cut the noise, protect the feeling.
            </span>
          </p>
        </div>

        {/* Quote & Signed block on the left, leaving room for Animated SVG Lotus on bottom-right */}
        <div className="editorial-border relative mt-2 flex min-h-[155px] flex-col justify-between border-t pt-4">
          <div className="relative z-10 max-w-[66%] space-y-2.5">
            <div className="flex items-start gap-2">
              <span className="font-editorial text-2xl leading-none italic opacity-75">
                “
              </span>
              <p className="font-editorial fluid-quote italic opacity-90">
                Before you can be great, you must first be good. Before being
                good, you must accept being bad. And before being bad, you must
                allow yourself to start.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1 pl-4">
              <span className="editorial-muted text-[9px] tracking-widest uppercase">
                SIGNED
              </span>
              <span className="editorial-border w-10 border-b" />
              <span className="font-editorial text-base italic">
                Phong Phan
              </span>
            </div>
          </div>
        </div>
      </div>

      <AboutLotusPond sectionRef={sectionRef} />
    </section>
  )
}
