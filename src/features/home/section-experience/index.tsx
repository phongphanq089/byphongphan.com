import {
  ArrowUpRightIcon,
  CodeIcon,
  DeviceMobileIcon,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { type ReactNode, useState } from "react"

import { cn } from "@/shared/lib/utils"
import TextBurnNeon from "@/shared/ui/animation/text-burn-neon"
import { PPPixelMark } from "@/shared/ui/icons/pp-pixel-mark"

export interface SectionExperienceProps {
  className?: string
}

interface FeaturedProject {
  label: string
  href?: string
}

interface ExperienceRole {
  id: string
  title: string
  employmentType: string
  period: string
  duration?: string
  icon: ReactNode
  highlights: readonly string[]
  projectsLabel: string
  projects: readonly FeaturedProject[]
  skills: readonly string[]
}

interface ExperienceCompany {
  id: string
  logo: ReactNode
  name: string
  location: string
  roles: readonly ExperienceRole[]
}

const EXPERIENCE_DATA: readonly ExperienceCompany[] = [
  {
    id: "freelancer",
    logo: (
      <span className="inline-flex h-7 w-auto shrink-0 items-center justify-center rounded-[5px] border border-border bg-muted/40 px-1.5">
        <PPPixelMark size={20} />
      </span>
    ),
    name: "Freelancer & Open Source",
    location: "Viet Nam (Remote)",
    roles: [
      {
        id: "freelancer-creator",
        title: "Independent Engineer & Creator",
        employmentType: "Freelance · Open Source",
        period: "2025 — ∞",
        icon: <CodeIcon className="size-4" weight="duotone" />,
        highlights: [
          "Architect and maintain the @byphongphan open-source UI registry (components, production blocks, and composable React hooks).",
          "Craft custom WebGL2 shaders, spring-physics micro-interactions, and fluid UI primitives.",
          "Build and ship the @byphongphan MCP Server so AI coding agents can browse and install components directly.",
          "Design & engineer fullstack web apps and editorial CMS dashboards for independent clients.",
        ],
        projectsLabel: "FEATURED PROJECTS",
        projects: [
          { label: "byphongphan.com Registry", href: "/ui/craft" },
          { label: "UI Studio Blocks", href: "/ui/blocks" },
          { label: "MCP Registry Server", href: "/mcp" },
        ],
        skills: [
          "TypeScript",
          "React",
          "TanStack Start",
          "Tailwind CSS",
          "Motion",
          "WebGL2",
          "shadcn/registry",
        ],
      },
    ],
  },
  {
    id: "sweetsoft",
    logo: (
      <span className="inline-flex h-7 w-auto shrink-0 items-center justify-center rounded-[5px] border border-border bg-white/95 px-2">
        <img
          src="/SweetSoft.svg"
          alt="SweetSoft"
          className="h-3.5 w-auto object-contain"
        />
      </span>
    ),
    name: "SweetSoft",
    location: "Nha Trang, Viet Nam",
    roles: [
      {
        id: "sweetsoft-dev",
        title: "Mobile & Frontend Developer",
        employmentType: "Full-time",
        period: "2023 — ∞",
        duration: "3y+",
        icon: <DeviceMobileIcon className="size-4" weight="duotone" />,
        highlights: [
          "Develop and maintain cross-platform mobile applications (iOS & Android) and production web portals using React Native, React, and TypeScript.",
          "Translate Figma prototypes into reusable, accessible UI components and native-feeling mobile experiences.",
          "Optimize app startup performance, bundle size, and API state flows across complex multi-role dashboards and mobile workflows.",
          "Collaborate with backend engineers & product designers from kickoff through App Store, Play Store, and web deployment.",
        ],
        projectsLabel: "KEY PROJECTS",
        projects: [
          { label: "Cross-Platform Mobile Apps" },
          { label: "Enterprise Client Portal" },
          { label: "Booking & E-Commerce Suite" },
        ],
        skills: [
          "TypeScript",
          "React Native",
          "Expo",
          "React",
          "Next.js",
          "Tailwind CSS",
          "Zustand",
          "REST API",
        ],
      },
    ],
  },
]

export function SectionExperience({ className }: SectionExperienceProps) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set(["freelancer-creator", "sweetsoft-dev"])
  )

  const toggleRole = (roleId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(roleId)) {
        next.delete(roleId)
      } else {
        next.add(roleId)
      }
      return next
    })
  }

  return (
    <section
      id="experience"
      className={cn("relative border-b border-border", className)}
    >
      {/* Band 1: Section Header (flush to container edges) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="text-xs font-bold tracking-[0.2em] text-foreground uppercase">
          <TextBurnNeon>EXPERIENCE</TextBurnNeon>
        </h2>

        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          2023 — ∞
        </span>
      </div>

      {/* Band 2: Company & Role Timeline */}
      <div className="divide-y divide-border">
        {EXPERIENCE_DATA.map((company) => (
          <div key={company.id} className="px-5 py-5">
            {/* Company Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2.5">
                {company.logo}
                <h3 className="text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
                  {company.name}
                </h3>
              </div>

              <span className="font-mono text-[11px] text-muted-foreground">
                {company.location}
              </span>
            </div>

            {/* Roles */}
            <div className="space-y-4">
              {company.roles.map((role) => {
                const isExpanded = expandedIds.has(role.id)

                return (
                  <div key={role.id} className="relative">
                    {/* Role Toggle Header */}
                    <button
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      aria-expanded={isExpanded}
                      className="group flex w-full cursor-pointer items-start justify-between gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-[5px] border border-border bg-muted/30 text-muted-foreground transition-colors group-hover:text-foreground">
                          {role.icon}
                        </span>

                        <div className="space-y-0.5">
                          <div className="text-[15px] font-semibold text-foreground sm:text-base">
                            {role.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-muted-foreground">
                            <span>{role.employmentType}</span>
                            <span aria-hidden="true" className="opacity-40">
                              |
                            </span>
                            <span className="tabular-nums">{role.period}</span>
                            {role.duration ? (
                              <>
                                <span aria-hidden="true" className="opacity-40">
                                  |
                                </span>
                                <span className="tabular-nums">
                                  {role.duration}
                                </span>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {isExpanded ? (
                        <ChevronsDownUp className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                      ) : (
                        <ChevronsUpDown className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                      )}
                    </button>

                    {/* Expandable Timeline Content */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3.5 ml-3.5 space-y-4 border-l border-border pl-6">
                            {/* Highlights */}
                            <ul className="space-y-2.5 text-sm leading-relaxed text-foreground/95 sm:text-[15px]">
                              {role.highlights.map((point) => (
                                <li
                                  key={point}
                                  className="relative pl-4 before:absolute before:top-2.5 before:left-0 before:size-1.5 before:rounded-full before:bg-muted-foreground/70"
                                >
                                  {point}
                                </li>
                              ))}
                            </ul>

                            {/* Projects */}
                            <div className="space-y-2">
                              <div className="font-mono text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
                                {role.projectsLabel}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {role.projects.map((project) =>
                                  project.href ? (
                                    <Link
                                      key={project.label}
                                      to={project.href}
                                      className="group/proj inline-flex items-center gap-1 rounded-[5px] border border-border bg-muted/30 px-2.5 py-1 text-xs font-medium text-foreground/90 transition-colors hover:border-foreground/30 hover:text-foreground"
                                    >
                                      <span>{project.label}</span>
                                      <ArrowUpRightIcon
                                        className="size-3 opacity-60 transition-transform group-hover/proj:translate-x-0.5 group-hover/proj:-translate-y-0.5 group-hover/proj:opacity-100"
                                        weight="bold"
                                      />
                                    </Link>
                                  ) : (
                                    <span
                                      key={project.label}
                                      className="inline-flex items-center rounded-[5px] border border-border bg-muted/30 px-2.5 py-1 text-xs font-medium text-foreground/90"
                                    >
                                      {project.label}
                                    </span>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Tech Stack */}
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {role.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex h-6 items-center rounded-[4px] border border-border bg-transparent px-2.5 font-mono text-[11px] text-foreground/80"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default SectionExperience
