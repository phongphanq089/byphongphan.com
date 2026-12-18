import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
  $setBlocksType,
} from "@lexical/selection"
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  type TextFormatType,
} from "lexical"
import {
  Bold,
  Code,
  Eraser,
  Italic,
  Strikethrough,
  Underline,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { TextColorPicker } from "../../components/text-color-picker"
import { ToolbarGroup, ToolbarSeparator } from "../../ui"
import { ToolbarTooltipButton } from "../../ui/toolbar-tooltip-button"

type InlineFormatKey =
  "bold" | "italic" | "underline" | "strikethrough" | "code"

const INLINE_FORMATS: {
  format: InlineFormatKey
  label: string
  title: string
  icon: typeof Bold
}[] = [
  { format: "bold", label: "Bold", title: "Bold (Ctrl+B)", icon: Bold },
  {
    format: "italic",
    label: "Italic",
    title: "Italic (Ctrl+I)",
    icon: Italic,
  },
  {
    format: "underline",
    label: "Underline",
    title: "Underline (Ctrl+U)",
    icon: Underline,
  },
  {
    format: "strikethrough",
    label: "Strikethrough",
    title: "Strikethrough",
    icon: Strikethrough,
  },
  { format: "code", label: "Inline Code", title: "Inline Code", icon: Code },
]

export function InlineFormatControls() {
  const [editor] = useLexicalComposerContext()
  const [activeFormats, setActiveFormats] = useState<
    Record<InlineFormatKey, boolean>
  >({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    code: false,
  })
  const [fontColor, setFontColor] = useState("")
  const [bgColor, setBgColor] = useState("")

  const syncInlineState = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return

    setActiveFormats({
      bold: selection.hasFormat("bold"),
      italic: selection.hasFormat("italic"),
      underline: selection.hasFormat("underline"),
      strikethrough: selection.hasFormat("strikethrough"),
      code: selection.hasFormat("code"),
    })
    setFontColor($getSelectionStyleValueForProperty(selection, "color", ""))
    setBgColor(
      $getSelectionStyleValueForProperty(selection, "background-color", "")
    )
  }, [])

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncInlineState()
      })
    })
  }, [editor, syncInlineState])

  const applyTextStyle = (
    property: "color" | "background-color",
    color: string
  ) => {
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { [property]: color || null })
      }
    })
  }

  const clearFormatting = () => {
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return

      INLINE_FORMATS.forEach(({ format }) => {
        if (selection.hasFormat(format as TextFormatType)) {
          selection.formatText(format as TextFormatType)
        }
      })

      $patchStyleText(selection, { color: null, "background-color": null })
      $setBlocksType(selection, () => $createParagraphNode())
    })
  }

  return (
    <>
      <ToolbarGroup>
        {INLINE_FORMATS.map(({ format, label, title, icon: Icon }) => (
          <ToolbarTooltipButton
            key={format}
            tooltip={title}
            ariaLabel={label}
            active={activeFormats[format]}
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format)}
          >
            <Icon className="size-3.5" />
          </ToolbarTooltipButton>
        ))}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextColorPicker
          mode="text"
          value={fontColor}
          onChange={(color) => applyTextStyle("color", color)}
        />
        <TextColorPicker
          mode="background"
          value={bgColor}
          onChange={(color) => applyTextStyle("background-color", color)}
        />

        <ToolbarTooltipButton
          tooltip="Clear Formatting"
          onClick={clearFormatting}
        >
          <Eraser className="size-3.5" />
        </ToolbarTooltipButton>
      </ToolbarGroup>
    </>
  )
}
