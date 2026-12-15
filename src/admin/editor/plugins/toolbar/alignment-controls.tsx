import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { $isElementNode } from "lexical"
import {
  $getSelection,
  $isRangeSelection,
  type ElementFormatType,
  FORMAT_ELEMENT_COMMAND,
  INDENT_CONTENT_COMMAND,
  OUTDENT_CONTENT_COMMAND,
} from "lexical"
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ChevronDown,
  IndentDecrease,
  IndentIncrease,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ToolbarGroup,
} from "../../ui"
import { ToolbarTooltipButton } from "../../ui/toolbar-tooltip-button"
import { cn } from "../../utils/cn"

type AlignOptionType = "left" | "center" | "right" | "justify"

const ALIGN_OPTIONS: {
  value: AlignOptionType
  label: string
  icon: typeof AlignLeft
}[] = [
  { value: "left", label: "Left align", icon: AlignLeft },
  { value: "center", label: "Center align", icon: AlignCenter },
  { value: "right", label: "Right align", icon: AlignRight },
  { value: "justify", label: "Justify", icon: AlignJustify },
]

export function AlignmentControls() {
  const [editor] = useLexicalComposerContext()
  const [elementFormat, setElementFormat] = useState<AlignOptionType>("left")

  const syncAlignment = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return

    const anchorNode = selection.anchor.getNode()
    const element =
      anchorNode.getKey() === "root"
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    if ($isElementNode(element)) {
      const format: ElementFormatType = element.getFormatType()
      if (
        format === "left" ||
        format === "center" ||
        format === "right" ||
        format === "justify"
      ) {
        setElementFormat(format)
      } else {
        setElementFormat("left")
      }
    }
  }, [])

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncAlignment()
      })
    })
  }, [editor, syncAlignment])

  const currentAlign =
    ALIGN_OPTIONS.find((item) => item.value === elementFormat) ??
    ALIGN_OPTIONS[0]
  const CurrentIcon = currentAlign.icon

  return (
    <ToolbarGroup>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-1.5"
              aria-label="Text alignment"
            >
              <CurrentIcon className="size-3.5" />
              <ChevronDown className="size-3 opacity-60" />
            </Button>
          }
        />

        <DropdownMenuContent align="start" className="w-40">
          {ALIGN_OPTIONS.map(({ value, label, icon: Icon }) => {
            const isActive = elementFormat === value
            return (
              <DropdownMenuItem
                key={value}
                onClick={() =>
                  editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, value)
                }
                className={cn(
                  "gap-2 text-xs",
                  isActive && "bg-primary/10 font-medium text-primary"
                )}
              >
                <Icon className="size-3.5" />
                <span>{label}</span>
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <ToolbarTooltipButton
        tooltip="Outdent (Shift+Tab)"
        ariaLabel="Outdent"
        onClick={() =>
          editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined)
        }
      >
        <IndentDecrease className="size-3.5" />
      </ToolbarTooltipButton>

      <ToolbarTooltipButton
        tooltip="Indent (Tab)"
        ariaLabel="Indent"
        onClick={() =>
          editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined)
        }
      >
        <IndentIncrease className="size-3.5" />
      </ToolbarTooltipButton>
    </ToolbarGroup>
  )
}
