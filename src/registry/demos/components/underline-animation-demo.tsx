import { UnderlineAnimation } from "@/registry/animated/underline-animation"

const CENTER_LINKS = ["About", "Projects", "Writing", "Playground", "Contact"]

export function UnderlineAnimationDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-8 p-6 sm:p-10">
      {/* Directional Comparison */}
      <div className="flex w-full flex-col items-center gap-5 rounded-2xl border border-border/80 bg-background/60 p-6 shadow-xs backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-center gap-6">
          {CENTER_LINKS.map((link) => (
            <UnderlineAnimation
              key={link}
              as="span"
              direction="center"
              className="text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              {link}
            </UnderlineAnimation>
          ))}
        </div>

        <div className="h-px w-full bg-border/40" />

        <div className="flex flex-wrap items-center justify-center gap-8">
          <div className="flex flex-col items-center gap-1.5">
            <span className="font-mono text-[10px] text-muted-foreground uppercase">
              Left to Right
            </span>
            <UnderlineAnimation
              direction="left"
              className="text-base font-semibold text-primary"
            >
              Expand From Left
            </UnderlineAnimation>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <span className="font-mono text-[10px] text-muted-foreground uppercase">
              Right to Left
            </span>
            <UnderlineAnimation
              direction="right"
              className="text-base font-semibold text-primary"
            >
              Expand From Right
            </UnderlineAnimation>
          </div>
        </div>
      </div>

      {/* Contact Links Showcase */}
      <div className="flex w-full max-w-lg flex-col gap-8 rounded-2xl border border-border/80 bg-background/80 p-8 shadow-xs backdrop-blur-sm sm:flex-row sm:justify-between">
        {/* Left Column: Heading */}
        <div className="flex flex-col">
          <span className="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
            Contact
          </span>
        </div>

        {/* Right Column: Social & Email Links */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-start gap-2 text-sm font-semibold tracking-wider text-foreground uppercase">
            <UnderlineAnimation
              as="a"
              className="text-primary hover:text-primary"
              direction="center"
            >
              LinkedIn
            </UnderlineAnimation>
            <UnderlineAnimation
              as="a"
              className="text-primary hover:text-primary"
              direction="center"
            >
              Instagram
            </UnderlineAnimation>
            <UnderlineAnimation
              as="a"
              className="text-primary hover:text-primary"
              direction="center"
            >
              X (Twitter)
            </UnderlineAnimation>
            <UnderlineAnimation
              as="a"
              className="text-primary hover:text-primary"
              direction="center"
            >
              GitHub
            </UnderlineAnimation>
          </div>

          <div className="flex flex-col items-start gap-2 font-mono text-sm text-primary uppercase">
            <UnderlineAnimation
              as="a"
              className="tracking-wider"
              direction="center"
            >
              fancy@fancy.dev
            </UnderlineAnimation>
            <UnderlineAnimation
              as="a"
              className="tracking-wider"
              direction="left"
            >
              hello@byphongphan.com
            </UnderlineAnimation>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UnderlineAnimationDemo
