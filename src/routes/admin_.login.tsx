import { createFileRoute, Link, redirect } from "@tanstack/react-router"
import { motion, useReducedMotion } from "motion/react"

import { AdminLoginForm } from "@/admin/features/auth"
import { getAdminSessionFn } from "@/server/auth"
import { useTheme } from "@/shared/providers/theme-provider"
import { ModeToggle } from "@/shared/ui/system/mode-toggle"

export const Route = createFileRoute("/admin_/login")({
  beforeLoad: async () => {
    const session = await getAdminSessionFn()
    if (session) {
      throw redirect({ to: "/admin" })
    }
  },
  head: () => ({
    meta: [
      {
        title: "Admin Sign In | byphongphan.com",
      },
    ],
  }),
  component: AdminLoginPage,
})

const CROSSHAIR_AXES = [
  // Outer edge -> center (400, 400) so dashoffset animates inward into the starburst
  { x1: 400, y1: 0, x2: 400, y2: 400, delay: 0, gradId: "beam-v-top" },
  { x1: 400, y1: 800, x2: 400, y2: 400, delay: 0, gradId: "beam-v-bottom" },
  { x1: 0, y1: 400, x2: 400, y2: 400, delay: 0.9, gradId: "beam-h-left" },
  { x1: 800, y1: 400, x2: 400, y2: 400, delay: 0.9, gradId: "beam-h-right" },
  { x1: 0, y1: 0, x2: 400, y2: 400, delay: 1.8, gradId: "beam-d-tl" },
  { x1: 800, y1: 800, x2: 400, y2: 400, delay: 1.8, gradId: "beam-d-br" },
  { x1: 800, y1: 0, x2: 400, y2: 400, delay: 2.7, gradId: "beam-d-tr" },
  { x1: 0, y1: 800, x2: 400, y2: 400, delay: 2.7, gradId: "beam-d-bl" },
] as const

// Ordered clockwise from 12 o'clock
const STARBURST_RAYS = [
  { x1: 80, y1: 62, x2: 80, y2: 12 }, // 12:00
  { x1: 77, y1: 83, x2: 128, y2: 32 }, // 1:30 (signature long hand)
  { x1: 98, y1: 80, x2: 148, y2: 80 }, // 3:00
  { x1: 93, y1: 93, x2: 128, y2: 128 }, // 4:30
  { x1: 80, y1: 98, x2: 80, y2: 148 }, // 6:00
  { x1: 67, y1: 93, x2: 32, y2: 128 }, // 7:30
  { x1: 62, y1: 80, x2: 12, y2: 80 }, // 9:00
  { x1: 67, y1: 67, x2: 32, y2: 32 }, // 10:30
] as const

function BrandCrosshairEmblem() {
  const prefersReducedMotion = useReducedMotion()
  const { isDark } = useTheme()

  const beamMidColor = isDark
    ? "rgba(96, 165, 250, 0.75)"
    : "rgba(37, 99, 235, 0.65)"
  const beamHeadColor = isDark
    ? "rgba(255, 255, 255, 0.95)"
    : "rgba(15, 23, 42, 0.9)"
  const beamTailColor = isDark
    ? "rgba(59, 130, 246, 0)"
    : "rgba(37, 99, 235, 0)"

  return (
    <div
      className="pointer-events-none relative flex size-full items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Full-panel hairline crosshair axes + inward energy beams */}
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 800 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          {CROSSHAIR_AXES.map((axis) => (
            <linearGradient
              key={axis.gradId}
              id={axis.gradId}
              gradientUnits="userSpaceOnUse"
              x1={axis.x1}
              y1={axis.y1}
              x2={axis.x2}
              y2={axis.y2}
            >
              <stop offset="0%" stopColor={beamTailColor} />
              <stop offset="55%" stopColor={beamMidColor} />
              <stop offset="100%" stopColor={beamHeadColor} />
            </linearGradient>
          ))}
        </defs>

        {/* Base hairline axes — immediately visible on first paint */}
        <g
          className="stroke-foreground/[0.08] dark:stroke-white/[0.075]"
          strokeWidth="1"
        >
          {CROSSHAIR_AXES.map((axis, idx) => (
            <line
              key={idx}
              x1={axis.x1}
              y1={axis.y1}
              x2={axis.x2}
              y2={axis.y2}
            />
          ))}
        </g>

        {/* Animated color beams traveling inward into the center starburst */}
        {!prefersReducedMotion && (
          <g strokeWidth="1.5" strokeLinecap="round">
            {CROSSHAIR_AXES.map((axis) => (
              <motion.line
                key={axis.gradId}
                x1={axis.x1}
                y1={axis.y1}
                x2={axis.x2}
                y2={axis.y2}
                pathLength={100}
                stroke={`url(#${axis.gradId})`}
                strokeDasharray="18 120"
                initial={{ strokeDashoffset: 118, opacity: 0 }}
                animate={{
                  strokeDashoffset: [118, -18],
                  opacity: [0, 0.95, 0.95, 0],
                }}
                transition={{
                  duration: 2.6,
                  delay: axis.delay,
                  repeat: Infinity,
                  repeatDelay: 1.0,
                  ease: [0.4, 0, 0.2, 1],
                  times: [0, 0.15, 0.85, 1],
                }}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Center convergence aura when beams enter the starburst */}
      {!prefersReducedMotion && (
        <motion.div
          className="absolute z-0 size-40 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.14)_0%,rgba(15,23,42,0.04)_38%,transparent_70%)] xl:size-48 dark:bg-[radial-gradient(circle,rgba(96,165,250,0.22)_0%,rgba(255,255,255,0.06)_38%,transparent_70%)]"
          animate={{
            scale: [0.85, 1.15, 0.85],
            opacity: [0.25, 0.85, 0.25],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      {/* Center geometric starburst mark — immediately visible on first paint */}
      <motion.svg
        className="relative z-10 size-36 text-foreground xl:size-44"
        viewBox="0 0 160 160"
        fill="none"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: 120,
                repeat: Infinity,
                ease: "linear",
              }
        }
      >
        {/* Base crisp starburst */}
        <g stroke="currentColor" strokeWidth="4.5" strokeLinecap="butt">
          {STARBURST_RAYS.map((ray, idx) => (
            <motion.line
              key={idx}
              x1={ray.x1}
              y1={ray.y1}
              x2={ray.x2}
              y2={ray.y2}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: [0.78, 1, 0.78],
                    }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      duration: 2.4,
                      delay: idx * 0.22,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
            />
          ))}
        </g>

        {/* Subtle blue-white energy pulse absorbed along the rays */}
        {!prefersReducedMotion && (
          <g
            className="stroke-blue-600/80 dark:stroke-blue-300/90"
            strokeWidth="4.5"
            strokeLinecap="butt"
          >
            {STARBURST_RAYS.map((ray, idx) => (
              <motion.line
                key={`pulse-${idx}`}
                x1={ray.x1}
                y1={ray.y1}
                x2={ray.x2}
                y2={ray.y2}
                pathLength={100}
                strokeDasharray="30 100"
                initial={{ strokeDashoffset: 30, opacity: 0 }}
                animate={{
                  strokeDashoffset: [30, -100],
                  opacity: [0, 0.9, 0],
                }}
                transition={{
                  duration: 1.6,
                  delay: 0.45 * (idx % 4),
                  repeat: Infinity,
                  repeatDelay: 2.0,
                  ease: "easeOut",
                }}
              />
            ))}
          </g>
        )}
      </motion.svg>
    </div>
  )
}

function AdminLoginPage() {
  return (
    <div className="grid min-h-svh grid-cols-1 bg-[#f5f5f4] text-foreground lg:grid-cols-2 dark:bg-[#000000] dark:text-white">
      {/* Left Brand & Geometric Emblem Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#f5f5f4] p-8 lg:flex xl:p-10 dark:bg-[#000000]">
        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex items-baseline gap-0.5 text-lg font-medium tracking-tight text-foreground transition-opacity hover:opacity-80"
          >
            <span>byphongphan</span>
            <span className="text-[10px] font-normal text-foreground/65">
              ®
            </span>
          </Link>
        </div>

        <div className="absolute inset-0">
          <BrandCrosshairEmblem />
        </div>

        <div className="relative z-10">
          <p className="text-[11px] tracking-wide text-foreground/40">
            © byphongphan {new Date().getFullYear()}. All rights reserved.
          </p>
        </div>
      </aside>

      {/* Right Elevated Form Card Panel */}
      <main className="flex p-3 sm:p-4 lg:py-4 lg:pr-4 lg:pl-0">
        <section className="flex w-full flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-7 shadow-[0_8px_40px_rgba(0,0,0,0.04)] sm:rounded-3xl sm:p-12 lg:p-14 xl:p-16 dark:border-white/[0.04] dark:bg-[#111111] dark:shadow-none">
          {/* Top Bar */}
          <div className="flex items-center justify-between lg:justify-end">
            <Link
              to="/"
              className="inline-flex items-baseline gap-0.5 text-base font-medium tracking-tight text-foreground lg:hidden"
            >
              <span>byphongphan</span>
              <span className="text-[9px] font-normal text-foreground/65">
                ®
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <ModeToggle className="size-8 rounded-full border border-foreground/10 bg-transparent shadow-none hover:border-foreground/25 hover:bg-transparent" />

              <Link
                to="/"
                className="text-xs text-foreground/55 transition-colors hover:text-foreground"
              >
                Back to site
              </Link>
            </div>
          </div>

          {/* Form Area */}
          <div className="flex flex-1 flex-col pt-14 sm:pt-20 lg:pt-28">
            <h1 className="mb-10 text-4xl font-normal tracking-tight text-foreground sm:mb-12 sm:text-5xl">
              Login
            </h1>

            <AdminLoginForm />
          </div>

          {/* Mobile Footer */}
          <div className="lg:hidden">
            <p className="text-[11px] text-foreground/40">
              © byphongphan {new Date().getFullYear()}. All rights reserved.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
