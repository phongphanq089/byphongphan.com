import { useKeyboardShortcuts } from "@/shared/hooks/use-keyboard-shortcuts"
import { openCommandMenu } from "@/widgets/command-menu"

import { useStudioStore } from "../store/studio-store"

interface UseStudioKeyboardOptions {
  /** Single Escape handler — shell decides: close drawer, else leave detail. */
  onEscape: () => void
  /** Scroll to docs section when available. */
  onScrollToDocs?: () => void
  enabled?: boolean
}

/**
 * Studio keyboard map:
 *   Ctrl/Cmd + B → toggle sidebar
 *   F            → jump to Docs section (when the staged item ships MDX)
 *   C            → toggle Source Code inset drawer
 *   Escape       → close active drawer, else leave detail (shell-defined)
 *   Ctrl/Cmd + K → open command palette (registry-aware)
 */
export function useStudioKeyboard({
  onEscape,
  onScrollToDocs,
  enabled = true,
}: UseStudioKeyboardOptions) {
  const toggleSidebar = useStudioStore((state) => state.toggleSidebar)
  const toggleCode = useStudioStore((state) => state.toggleCode)
  const docsAvailable = useStudioStore((state) => state.docsAvailable)

  useKeyboardShortcuts(
    "mod+b",
    () => {
      toggleSidebar()
    },
    { enabled, preventDefault: true }
  )

  useKeyboardShortcuts(
    "f",
    () => {
      if (docsAvailable) onScrollToDocs?.()
    },
    { enabled, preventDefault: true }
  )

  useKeyboardShortcuts(
    "c",
    () => {
      toggleCode()
    },
    { enabled, preventDefault: true }
  )

  useKeyboardShortcuts(
    "escape",
    () => {
      onEscape()
    },
    { enabled, preventDefault: false }
  )

  useKeyboardShortcuts(
    "mod+k",
    () => {
      openCommandMenu()
    },
    { enabled, preventDefault: true }
  )
}
