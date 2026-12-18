import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { mergeRegister } from "@lexical/utils"
import {
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_LOW,
  REDO_COMMAND,
  UNDO_COMMAND,
} from "lexical"
import { Redo2, Undo2 } from "lucide-react"
import { useEffect, useState } from "react"

import { ToolbarGroup } from "../../ui"
import { ToolbarTooltipButton } from "../../ui/toolbar-tooltip-button"

export function HistoryControls() {
  const [editor] = useLexicalComposerContext()
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        CAN_UNDO_COMMAND,
        (payload) => {
          setCanUndo(payload)
          return false
        },
        COMMAND_PRIORITY_LOW
      ),
      editor.registerCommand(
        CAN_REDO_COMMAND,
        (payload) => {
          setCanRedo(payload)
          return false
        },
        COMMAND_PRIORITY_LOW
      )
    )
  }, [editor])

  return (
    <ToolbarGroup>
      <ToolbarTooltipButton
        tooltip="Undo (Ctrl+Z)"
        ariaLabel="Undo"
        disabled={!canUndo}
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
      >
        <Undo2 className="size-3.5" />
      </ToolbarTooltipButton>
      <ToolbarTooltipButton
        tooltip="Redo (Ctrl+Y)"
        ariaLabel="Redo"
        disabled={!canRedo}
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
      >
        <Redo2 className="size-3.5" />
      </ToolbarTooltipButton>
    </ToolbarGroup>
  )
}
