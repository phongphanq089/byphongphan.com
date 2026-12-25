import type { ComponentVariant } from "@/features/component-ui/types"
import { RulerWheelDemo } from "@/registry/demos/components/ruler-wheel-demo"

import { PhoneMockup } from "./ruler-wheel/phone-mockup"
import RulerWheelAudioChapters from "./ruler-wheel/ruler-wheel-audio-chapters"
import RulerWheelCameraDial from "./ruler-wheel/ruler-wheel-camera-dial"
import RulerWheelHeroBanner from "./ruler-wheel/ruler-wheel-hero-banner"
import RulerWheelMobileMenu from "./ruler-wheel/ruler-wheel-mobile-menu"

export const RULER_WHEEL_VARIANTS: ComponentVariant[] = [
  {
    id: "ruler-wheel-demo",
    title: "Release Log & Studio Works (Default)",
    description:
      "Monochrome engineering release timeline with hairline vernier ticks and an asymmetric studio architectural archive.",
    component: RulerWheelDemo,
  },
  {
    id: "ruler-wheel-mobile-menu",
    title: "Mobile Thumb Navigation",
    description:
      "Full-bleed mobile drawer inside a reusable PhoneMockup frame with left/right thumb reach switching and Drag-Safe semantic links.",
    component: RulerWheelMobileMenu,
  },
  {
    id: "ruler-wheel-hero-banner",
    title: "Full-Bleed Hero Banner",
    description:
      "Cinematic architectural hero banner with a floating curved RulerWheel overlay that switches featured case studies live.",
    component: RulerWheelHeroBanner,
  },
  {
    id: "ruler-wheel-camera-dial",
    title: "Camera Rangefinder Dial",
    description:
      "Monochrome optical viewfinder paired with a non-infinite linear focal length dial, shutter trigger, and camera sound profile.",
    component: RulerWheelCameraDial,
  },
  {
    id: "ruler-wheel-audio-chapters",
    title: "Audio Chapter Scrubber",
    description:
      "Editorial podcast chapter selector using flat linear geometry, chevron focus indicator, timestamp metadata, and stepper controls.",
    component: RulerWheelAudioChapters,
  },
]

export {
  PhoneMockup,
  RulerWheelAudioChapters,
  RulerWheelCameraDial,
  RulerWheelHeroBanner,
  RulerWheelMobileMenu,
}
