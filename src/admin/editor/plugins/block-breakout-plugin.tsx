import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { mergeRegister } from "@lexical/utils"
import {
  $createParagraphNode,
  $getSelection,
  $isParagraphNode,
  $isRangeSelection,
  COMMAND_PRIORITY_HIGH,
  KEY_ENTER_COMMAND,
} from "lexical"
import { useCallback, useEffect, useState } from "react"

import { BlockBreakoutButton } from "../components/block-breakout-button"

/**
 * Declare the types of ElementNode for which you want to display the "insert new line" button at the bottom-right corner.
 * In the future, when adding a new block (e.g., "columns-layout"), just add its type here.
 */
const BREAKOUT_NODE_TYPES = new Set([
  "collapsible-container",
  "layout-container",
  "code",
  "quote",
])

interface ActiveBlockPos {
  key: string
  top: number
  right: number
}

export function BlockBreakoutPlugin() {
  const [editor] = useLexicalComposerContext()
  const [activeBlock, setActiveBlock] = useState<ActiveBlockPos | null>(null)

  const syncActiveBlock = useCallback(() => {
    editor.getEditorState().read(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) {
        setActiveBlock(null)
        return
      }

      const anchorNode = selection.anchor.getNode()
      const topBlock =
        anchorNode.getKey() === "root"
          ? null
          : anchorNode.getTopLevelElementOrThrow()

      if (!topBlock || !BREAKOUT_NODE_TYPES.has(topBlock.getType())) {
        setActiveBlock(null)
        return
      }

      const key = topBlock.getKey()
      const domElem = editor.getElementByKey(key)
      const rootElem = editor.getRootElement()
      if (!domElem || !rootElem) {
        setActiveBlock(null)
        return
      }

      const domRect = domElem.getBoundingClientRect()
      const rootRect = rootElem.getBoundingClientRect()

      setActiveBlock({
        key,
        top: domRect.bottom - rootRect.top - 28,
        right: rootRect.right - domRect.right + 8,
      })
    })
  }, [editor])

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(() => {
        syncActiveBlock()
      }),
      // support for Ctrl/Cmd + Enter to break out of the block and insert a new line
      editor.registerCommand(
        KEY_ENTER_COMMAND,
        (event) => {
          if (!event || (!event.ctrlKey && !event.metaKey)) return false

          const selection = $getSelection()
          if (!$isRangeSelection(selection)) return false

          const topBlock = selection.anchor
            .getNode()
            .getTopLevelElementOrThrow()

          if (!BREAKOUT_NODE_TYPES.has(topBlock.getType())) return false

          event.preventDefault()

          const nextSibling = topBlock.getNextSibling()
          if (
            $isParagraphNode(nextSibling) &&
            nextSibling.getTextContentSize() === 0
          ) {
            nextSibling.selectStart()
            return true
          }

          const p = $createParagraphNode()
          topBlock.insertAfter(p)
          p.selectStart()
          return true
        },
        COMMAND_PRIORITY_HIGH
      )
    )
  }, [editor, syncActiveBlock])

  if (!activeBlock) return null

  return (
    <div
      className="pointer-events-auto absolute z-10"
      style={{ top: activeBlock.top, right: activeBlock.right }}
    >
      <BlockBreakoutButton nodeKey={activeBlock.key} />
    </div>
  )
}
