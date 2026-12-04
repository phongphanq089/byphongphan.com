# macOS Toast

> macOS Sequoia-inspired stacked glass notification system with four-layer zero-bleed occlusion, 3D deck expansion, inline reply, live progress, and Web Audio chimes.

## Installation

  

  ```bash
npx shadcn@latest add https://byphongphan.com/r/macos-toast.json
```

  
    
      - Install the icon dependency:
      ```bash
npm install lucide-react
```

      - Copy the component files into your project:
      ```tsx
// animated/macos-toast/index.ts
export {
  isMacToastSoundEnabled,
  playMacToastSound,
  setMacToastSoundEnabled,
} from "./sound"
export { macToast } from "./toast"
export { MacOSToastCard } from "./toast-card"
export { MacOSToaster } from "./toaster"
export type {
  MacToastAction,
  MacToastCardProps,
  MacToastCustomOptions,
  MacToasterProps,
  MacToastMaterial,
  MacToastOptions,
  MacToastPosition,
  MacToastPromiseMessages,
  MacToastPromiseStep,
  MacToastRecord,
  MacToastRenderFn,
  MacToastReplyConfig,
  MacToastSoundType,
  MacToastStackMeta,
  MacToastTheme,
  MacToastVariant,
} from "./types"

```

      - Update import paths to match your project directory structure.
    
  

---

## Anatomy

```text
MacOSToaster (Fixed viewport host with ResizeObserver slot measurement & hover bridge)
├── Stack Control Bar (Notification count badge, Pin/Unpin toggle, Clear All)
└── MeasuredToastSlot[] (3D deck transforms & rear-card height clamping)
    └── MacOSToastCard (Four-layer zero-bleed glass or solid ceramic surface)
        ├── Floating Close Pill
        ├── Tactile 3D Squircle Badge + Content + Progress / Expandable Drawer
        ├── Split Vertical Hairline Action Column (Reply / Action / Cancel)
        └── Inline Quick Reply Form
```

---

## Usage

### Mount the Toaster

```tsx
import { MacOSToaster } from "@/components/macos-toast"

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <MacOSToaster position="top-right" material="frosted" theme="auto" />
    </>
  )
}
```

### Trigger Notifications Imperatively

```tsx
import { macToast } from "@/components/macos-toast"

macToast.success("Build Completed", {
  subtitle: "1.4s",
  description: "Production bundle deployed to global edge network.",
  action: {
    label: "Inspect",
    onClick: () => console.log("Inspecting build..."),
  },
  cancel: {
    label: "Close",
  },
})
```

### Promise Morphing

```tsx
macToast.promise(syncRegistry(), {
  loading: {
    title: "Syncing Registry...",
    subtitle: "Edge",
    description: "Compiling UI tokens and verifying glass occlusion.",
  },
  success: (data) => ({
    title: "Registry Synced",
    subtitle: data.time,
    description: "All components are live and cached.",
  }),
  error: () => ({
    title: "Sync Failed",
    description: "Timed out while connecting to remote origin.",
  }),
})
```

---

## Props

### `MacOSToaster`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `position` | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"top-right"` | Viewport anchor corner or edge for the notification deck. |
| `expandByDefault` | `boolean` | `false` | Keeps the stack expanded instead of collapsing into a 3D deck. |
| `theme` | `"auto" \| "light" \| "dark"` | `"auto"` | Surface appearance. `"auto"` follows Tailwind `dark:` class on the document. |
| `material` | `"frosted" \| "solid"` | `"frosted"` | Zero-bleed translucent frosted glass or 100% opaque ceramic surface. |
| `maxVisible` | `number` | `3` | Maximum number of stacked cards visible when collapsed. |
| `soundEnabled` | `boolean` | `true` | Enables or mutes the built-in Web Audio notification chimes. |
| `ariaLabel` | `string` | `"Notifications"` | Accessible region label for the toaster viewport. |

### `macToast.show(options)`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `title` | `ReactNode` | `—` | Primary notification heading. |
| `description` | `ReactNode` | `undefined` | Supporting body text (clamped to 2 lines). |
| `variant` | `"default" \| "success" \| "error" \| "warning" \| "info" \| "loading"` | `"default"` | Visual preset for the squircle badge, ambient glow, and sound cue. |
| `subtitle` | `string` | `undefined` | Compact pill badge rendered next to the title. |
| `timestamp` | `string` | `"now"` | Timestamp label shown when no split action column is present. |
| `action` | `{ label: string; onClick?: () => void; keepOpen?: boolean }` | `undefined` | Primary action button in the right hairline column. |
| `cancel` | `{ label: string; onClick?: () => void }` | `undefined` | Secondary dismiss button in the right hairline column. |
| `expandableContent` | `ReactNode` | `undefined` | Collapsible drawer content toggled by clicking the card or expand trigger. |
| `replyConfig` | `{ buttonLabel?: string; placeholder?: string; onSend?: (message: string) => void }` | `undefined` | Inline quick-reply input revealed inside the card. |
| `progress` | `number` | `undefined` | Live progress bar percentage (`0` to `100`). |
| `duration` | `number` | `8500` | Auto-dismiss delay in milliseconds. Use `Infinity` for persistent toasts. |
| `silent` | `boolean` | `false` | Suppresses the Web Audio chime for this notification. |
