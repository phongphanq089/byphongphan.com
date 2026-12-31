import type { GlassSurfaceProps } from "./glass-surface"

/**
 * Pure-GPU iOS spring-pop transition anchored to the trigger's transform-origin.
 * Intentionally omits CSS `filter: blur` so WebGL2 glass refraction stays crisp.
 */
export const GLASS_POPUP_TRANSITION =
  "origin-(--transform-origin) transition-[transform,opacity] duration-[320ms] ease-[cubic-bezier(0.22,1.22,0.36,1)] data-[starting-style]:scale-[0.88] data-[starting-style]:opacity-0 data-[side=bottom]:data-[starting-style]:-translate-y-2 data-[side=top]:data-[starting-style]:translate-y-2 data-[side=left]:data-[starting-style]:translate-x-2 data-[side=right]:data-[starting-style]:-translate-x-2 data-[ending-style]:duration-150 data-[ending-style]:ease-in data-[ending-style]:scale-[0.94] data-[ending-style]:opacity-0 motion-reduce:transition-none"

/** Immediate SSR / first-paint CSS glass fallback for clear controls & triggers. */
export const GLASS_FALLBACK_CLEAR =
  "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[ink=dark]:text-neutral-900 data-[ink=light]:text-white"

/** Immediate SSR / first-paint CSS glass fallback for floating popup panels. */
export const GLASS_FALLBACK_POPUP =
  "border border-black/10 bg-white/80 text-neutral-900 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-neutral-900/75 dark:text-white data-[ink=dark]:text-neutral-900 data-[ink=light]:text-white"

/** Drops CSS fallback styles the instant WebGL2 `GlassSurface` draws its first frame. */
export const GLASS_READY_HANDOFF =
  "data-[glass-ready]:border-transparent data-[glass-ready]:bg-transparent data-[glass-ready]:shadow-none data-[glass-ready]:backdrop-blur-none"

/**
 * Calibrated React Bits optical defaults for clear interactive controls
 * (`tintOpacity: 0.7` yields full `veil = 1.0` bevel, lip halo, and specular glint).
 */
export const GLASS_SURFACE_CONTROL = {
  tint: "auto",
  tintOpacity: 0.7,
  frost: 10,
  refraction: 1,
  depth: 20,
  dispersion: 0.35,
  shine: 1,
  shadow: 0.5,
  followPointer: true,
  adaptive: true,
} satisfies Partial<GlassSurfaceProps>

/** Calibrated React Bits optical defaults for floating popup surfaces. */
export const GLASS_SURFACE_POPUP = {
  tint: "auto",
  tintOpacity: 0.75,
  frost: 12,
  refraction: 1,
  depth: 22,
  dispersion: 0.25,
  shine: 1,
  shadow: 0.65,
  followPointer: true,
  adaptive: true,
} satisfies Partial<GlassSurfaceProps>

/** Calibrated optical defaults for colored tinted glass surfaces. */
export const GLASS_SURFACE_TINTED = {
  tintOpacity: 0.65,
  frost: 10,
  refraction: 1,
  depth: 20,
  dispersion: 0.25,
  shine: 1,
  shadow: 0.5,
  followPointer: true,
  adaptive: false,
} satisfies Partial<GlassSurfaceProps>
