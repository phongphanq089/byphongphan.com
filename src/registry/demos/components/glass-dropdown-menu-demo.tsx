import {
  BellIcon,
  ChevronDownIcon,
  CopyIcon,
  KeyboardIcon,
  PaletteIcon,
  SettingsIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"
import { useState } from "react"

import {
  GlassDropdownMenu,
  GlassDropdownMenuCheckboxItem,
  GlassDropdownMenuContent,
  GlassDropdownMenuGroup,
  GlassDropdownMenuItem,
  GlassDropdownMenuLabel,
  GlassDropdownMenuRadioGroup,
  GlassDropdownMenuRadioItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuShortcut,
  GlassDropdownMenuSub,
  GlassDropdownMenuSubContent,
  GlassDropdownMenuSubTrigger,
  GlassDropdownMenuTrigger,
  type GlassDropdownMenuOpening,
} from "@/registry/animated/glass-dropdown-menu"

const OPENINGS: { opening: GlassDropdownMenuOpening; label: string }[] = [
  { opening: "stretch", label: "Stretch" },
  { opening: "morph", label: "Morph" },
  { opening: "grow", label: "Grow" },
]

function DropdownSample({
  opening,
  label,
}: {
  opening: GlassDropdownMenuOpening
  label: string
}) {
  const [notifications, setNotifications] = useState(true)
  const [density, setDensity] = useState("comfortable")

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
        {label}
      </span>
      <GlassDropdownMenu opening={opening}>
        <GlassDropdownMenuTrigger>
          Actions
          <ChevronDownIcon aria-hidden="true" className="opacity-60" />
        </GlassDropdownMenuTrigger>

        <GlassDropdownMenuContent>
          <GlassDropdownMenuGroup>
            <GlassDropdownMenuLabel>Workspace</GlassDropdownMenuLabel>
            <GlassDropdownMenuItem index={0}>
              <UserIcon />
              Profile
              <GlassDropdownMenuShortcut>⇧⌘P</GlassDropdownMenuShortcut>
            </GlassDropdownMenuItem>
            <GlassDropdownMenuItem index={1}>
              <CopyIcon />
              Duplicate
              <GlassDropdownMenuShortcut>⌘D</GlassDropdownMenuShortcut>
            </GlassDropdownMenuItem>
            <GlassDropdownMenuSub>
              <GlassDropdownMenuSubTrigger index={2}>
                <SettingsIcon />
                Preferences
              </GlassDropdownMenuSubTrigger>
              <GlassDropdownMenuSubContent>
                <GlassDropdownMenuItem>
                  <PaletteIcon />
                  Appearance
                </GlassDropdownMenuItem>
                <GlassDropdownMenuItem>
                  <BellIcon />
                  Alerts
                </GlassDropdownMenuItem>
                <GlassDropdownMenuItem>
                  <KeyboardIcon />
                  Shortcuts
                </GlassDropdownMenuItem>
              </GlassDropdownMenuSubContent>
            </GlassDropdownMenuSub>
          </GlassDropdownMenuGroup>

          <GlassDropdownMenuSeparator />

          <GlassDropdownMenuCheckboxItem
            checked={notifications}
            index={3}
            onCheckedChange={setNotifications}
            variant="switch"
          >
            Notifications
          </GlassDropdownMenuCheckboxItem>

          <GlassDropdownMenuSeparator />

          <GlassDropdownMenuGroup>
            <GlassDropdownMenuLabel>Density</GlassDropdownMenuLabel>
            <GlassDropdownMenuRadioGroup
              value={density}
              onValueChange={setDensity}
            >
              <GlassDropdownMenuRadioItem index={4} value="compact">
                Compact
              </GlassDropdownMenuRadioItem>
              <GlassDropdownMenuRadioItem index={5} value="comfortable">
                Comfortable
              </GlassDropdownMenuRadioItem>
            </GlassDropdownMenuRadioGroup>
          </GlassDropdownMenuGroup>

          <GlassDropdownMenuSeparator />

          <GlassDropdownMenuItem index={6} variant="destructive">
            <Trash2Icon />
            Delete
            <GlassDropdownMenuShortcut>⌘⌫</GlassDropdownMenuShortcut>
          </GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </div>
  )
}

export function GlassDropdownMenuDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-8 p-6">
      {OPENINGS.map(({ opening, label }) => (
        <DropdownSample key={opening} opening={opening} label={label} />
      ))}
    </div>
  )
}
