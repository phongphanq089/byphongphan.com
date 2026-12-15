import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
} from "@lexical/selection"
import { $getSelection, $isRangeSelection } from "lexical"
import { Minus, Plus } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { ToolbarGroup } from "../../ui"
import { ToolbarTooltipButton } from "../../ui/toolbar-tooltip-button"

const DEFAULT_FONT_SIZE = 16
const MIN_FONT_SIZE = 10
const MAX_FONT_SIZE = 48
const FONT_SIZE_STEP = 2

export function FontSizeControls() {
  const [editor] = useLexicalComposerContext()
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE)

  const syncFontSize = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return

    const raw = $getSelectionStyleValueForProperty(
      selection,
      "font-size",
      `${DEFAULT_FONT_SIZE}px`
    )
    const parsed = Number.parseInt(raw, 10)
    if (!Number.isNaN(parsed)) {
      setFontSize(parsed)
    }
  }, [])

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncFontSize()
      })
    })
  }, [editor, syncFontSize])

  const updateFontSize = (nextSize: number) => {
    const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, nextSize))
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { "font-size": `${clamped}px` })
      }
    })
    setFontSize(clamped)
  }

  return (
    <ToolbarGroup className="rounded-lg border border-border/70 bg-background/50 px-0.5">
      <ToolbarTooltipButton
        tooltip="Decrease font size"
        disabled={fontSize <= MIN_FONT_SIZE}
        onClick={() => updateFontSize(fontSize - FONT_SIZE_STEP)}
      >
        <Minus className="size-3" />
      </ToolbarTooltipButton>

      <span
        className="min-w-6 text-center font-mono text-xs font-medium text-foreground tabular-nums select-none"
        aria-label={`Font size ${fontSize}px`}
      >
        {fontSize}
      </span>

      <ToolbarTooltipButton
        tooltip="Increase font size"
        disabled={fontSize >= MAX_FONT_SIZE}
        onClick={() => updateFontSize(fontSize + FONT_SIZE_STEP)}
      >
        <Plus className="size-3" />
      </ToolbarTooltipButton>
    </ToolbarGroup>
  )
}
