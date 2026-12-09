import type { ComponentVariant } from "@/features/component-ui/types"
import { CardDemo } from "@/registry/demos/components/card-demo"

import CardExpandableBillingUsageCard from "./card/card-expandable-billing-usage-card"
import CardFrameDemo from "./card/card-frame-demo"
import CardGradientGlassFeature from "./card/card-gradient-glass-feature"
import CardGradientGlassPost from "./card/card-gradient-glass-post"
import { CardStackedDeptEffect } from "./card/card-stacked-depth-effect"
import { CardWithFullImage } from "./card/card-with-full-image"
import CardWithImage from "./card/card-with-image"
import { CardWithImageScale } from "./card/card-with-image-scale"
import FullCardFadeEffect from "./card/full-card-fade-effect"

export const CARD_VARIANTS: ComponentVariant[] = [
  {
    id: "card-demo",
    title: "Basic Card",
    description:
      "Standard Card with CardHeader, CardContent (CardPanel), and CardFooter.",
    component: CardDemo,
  },
  {
    id: "card-frame-demo",
    title: "Card Frame & Panel",
    description:
      "Framed outer shell with muted header/footer chrome wrapping an inset Card and CardPanel.",
    component: CardFrameDemo,
  },
  {
    id: "card-gradient-glass-post",
    title: "Gradient Glass Social Post Card",
    description:
      "Double-shell frosted glassmorphism card with ambient hover sheen, avatar, and nested reply thread.",
    component: CardGradientGlassPost,
  },
  {
    id: "card-gradient-glass-feature",
    title: "Gradient Glass Feature Metric Card",
    description:
      "Frosted glass feature container with glowing indicator, prominent metric, and call-to-action.",
    component: CardGradientGlassFeature,
  },
  {
    id: "card-with-image",
    title: "Card with Image",
    component: CardWithImage,
  },
  {
    id: "card-with-image-scale",
    title: "Card with image scale hover effect",
    component: CardWithImageScale,
  },
  {
    id: "card-with-full-image",
    title: "Card with full image",
    component: CardWithFullImage,
  },
  {
    id: "full-card-fade-effect",
    title: " Full card with image and shadow fade effect",
    component: FullCardFadeEffect,
  },
  {
    id: "card-stacked-depth-effect",
    title: " Full card with image and shadow fade effect",
    component: CardStackedDeptEffect,
  },
  {
    id: "card-expandable-billing-usage-card",
    title: "Expandable billing usage card",
    component: CardExpandableBillingUsageCard,
  },
]

export {
  CardDemo,
  CardExpandableBillingUsageCard,
  CardFrameDemo,
  CardGradientGlassFeature,
  CardGradientGlassPost,
  CardStackedDeptEffect,
  CardWithFullImage,
  CardWithImage,
  CardWithImageScale,
  FullCardFadeEffect,
}
