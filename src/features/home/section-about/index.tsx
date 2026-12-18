import { Code2, Globe, Mail, MapPin, Phone } from "lucide-react"
import { useRef } from "react"

import { siteConfig } from "@/shared/config"
import { cn } from "@/shared/lib/utils"
import TextBurnNeon from "@/shared/ui/animation/text-burn-neon"

import { DraftingTimeReadout } from "../components/drafting-time-readout"
import { PhongPhanSignature } from "../components/phong-phan-signature"
import AboutGithubcontributions from "./components/about-github-contributions"
import { AboutHeroHeadline } from "./components/about-hero-headline"
import { AboutHeroSocials } from "./components/about-hero-socials"
import { AboutHeroStory } from "./components/about-hero-story"
import { AboutLotusPond } from "./components/about-lotus-pond"

export interface SectionAboutProps {
  className?: string
}

function InfoRow({
  icon,
  children,
}: {
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[13px] text-foreground/90">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground">
        {icon}
      </span>
      <span className="min-w-0 truncate">{children}</span>
    </div>
  )
}

export function SectionAbout({ className }: SectionAboutProps) {
  const quoteSectionRef = useRef<HTMLDivElement>(null)

  return (
    <section
      id="about-story"
      className={cn(
        "relative overflow-hidden border-b border-border",
        className
      )}
    >
      {/* Band 1: Header (flush to container edges) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h2 className="home-section-title text-foreground">
          <TextBurnNeon>ABOUT</TextBurnNeon>
        </h2>
        <DraftingTimeReadout
          location="Ninh Hoà, Khánh Hoà"
          variant="compact"
          showStatusDot={false}
          className="flex-wrap"
        />
      </div>

      {/* Band 2: Role & Intro Statement */}
      <div className="space-y-2.5 border-b border-border px-5 py-5">
        <AboutHeroHeadline role="Frontend Engineer · Fullstack Capable" />
        <p className="text-base leading-snug font-medium tracking-[-0.01em] text-foreground sm:text-lg">
          Crafting fluid interfaces, micro-interactions &amp; high-craft web
          systems with obsessive attention to detail.
        </p>
      </div>

      {/* Band 3: Flush 2-Column Info Grid & Socials */}
      <div className="border-b border-border">
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="space-y-2.5 px-5 py-4">
            <InfoRow icon={<Code2 className="size-3.5" />}>
              Frontend Engineer {siteConfig.registry.namespace}
            </InfoRow>
            <InfoRow icon={<MapPin className="size-3.5" />}>
              Ninh Hoà, Khánh Hoà, {siteConfig.author.location}
            </InfoRow>
            <InfoRow icon={<Mail className="size-3.5" />}>
              <a
                href={siteConfig.social.email.href}
                className="transition-colors hover:text-foreground hover:underline"
              >
                {siteConfig.author.email}
              </a>
            </InfoRow>
          </div>

          <div className="space-y-2.5 px-5 py-4">
            <InfoRow icon={<Phone className="size-3.5" />}>
              <a
                href={`tel:${siteConfig.author.phone}`}
                className="transition-colors hover:text-foreground hover:underline"
              >
                {siteConfig.author.phone}
              </a>
            </InfoRow>
            <InfoRow icon={<Globe className="size-3.5" />}>
              <a
                href={siteConfig.url}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-foreground hover:underline"
              >
                {siteConfig.url.replace(/^https?:\/\//, "")}
              </a>
            </InfoRow>
          </div>
        </div>

        <div className="border-t border-border px-5 py-3">
          <AboutHeroSocials />
        </div>
      </div>

      {/* Band 4: Interactive Highlighted Bio Story */}
      <div className="border-b border-border px-5 pt-14 pb-6">
        <AboutHeroStory className="pt-0" />
      </div>

      {/* Band 5: GitHub Contributions */}
      <div className="border-b border-border px-5 py-5">
        <AboutGithubcontributions className="pt-0" />
      </div>

      {/* Band 6: Quote & Signature on the left, Animated SVG Lotus on bottom-right */}
      <div
        ref={quoteSectionRef}
        className="relative min-h-[230px] overflow-hidden px-5 pt-6 pb-5 sm:min-h-[250px]"
      >
        <div className="relative z-10 max-w-[62%] space-y-4 sm:max-w-[65%]">
          <div className="flex items-start gap-2">
            <span className="font-editorial text-2xl leading-none italic opacity-75">
              “
            </span>
            <p className="font-editorial text-[15px] leading-relaxed text-foreground/85 italic sm:text-base">
              Before you can be great, you must first be good. Before being
              good, you must accept being bad. And before being bad, you must
              allow yourself to start.
            </p>
          </div>

          <div className="pl-2">
            <PhongPhanSignature className="w-36 text-foreground sm:w-44" />
          </div>
        </div>

        <AboutLotusPond
          sectionRef={quoteSectionRef}
          className="max-h-[220px] w-auto sm:max-h-[245px]"
        />
      </div>
    </section>
  )
}

export default SectionAbout
