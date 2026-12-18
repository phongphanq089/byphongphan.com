import {
  BadButtonFeedbackDemo,
  GoodButtonFeedbackDemo,
} from "./demos/button-feedback-demo"
import {
  BadModalAnimationDemo,
  GoodModalAnimationDemo,
} from "./demos/spring-modal-demo"
import { SpringPlaygroundDemo } from "./demos/spring-playground-demo"
import type { BlogDemoEntry } from "./types"

export const BLOG_DEMOS: readonly BlogDemoEntry[] = [
  {
    id: "button-feedback-comparison",
    title: "Async Button Feedback",
    description:
      "Compare missing loading/lock state vs smooth spring feedback and double-submit protection.",
    category: "ui",
    kind: "comparison",
    badLabel: "Bad UI",
    goodLabel: "Good UI",
    badDescription:
      "Allows rapid double-clicks, no loading indicator, abrupt label jump.",
    goodDescription:
      "Locks duplicate requests, keeps fixed width, animates state smoothly.",
    BadComponent: BadButtonFeedbackDemo,
    GoodComponent: GoodButtonFeedbackDemo,
  },
  {
    id: "modal-spring-comparison",
    title: "Popover Entrance & Exit Motion",
    description:
      "Compare linear scale-from-zero CSS animation vs natural spring physics with exit transition.",
    category: "animation",
    kind: "comparison",
    badLabel: "Bad Animation",
    goodLabel: "Good Animation",
    badDescription:
      "550ms linear easing from scale(0) feels sluggish and disappears abruptly.",
    goodDescription:
      "Spring physics from scale(0.94) feels responsive and exits cleanly.",
    BadComponent: BadModalAnimationDemo,
    GoodComponent: GoodModalAnimationDemo,
  },
  {
    id: "spring-physics-playground",
    title: "Spring Physics Playground",
    description:
      "Single interactive demo to tweak stiffness & damping in real time.",
    category: "animation",
    kind: "single",
    Component: SpringPlaygroundDemo,
  },
]

const BLOG_DEMO_MAP = new Map(BLOG_DEMOS.map((demo) => [demo.id, demo]))

export function getBlogDemoById(id: string): BlogDemoEntry | undefined {
  return BLOG_DEMO_MAP.get(id)
}
