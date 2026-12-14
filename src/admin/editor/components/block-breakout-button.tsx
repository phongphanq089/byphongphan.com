import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { $createParagraphNode, $getNodeByKey, $isParagraphNode } from "lexical"
import { CornerDownLeft } from "lucide-react"

import { cn } from "../utils/cn"

interface BlockBreakoutButtonProps {
  nodeKey: string
  className?: string
}

export function BlockBreakoutButton({
  nodeKey,
  className,
}: BlockBreakoutButtonProps) {
  const [editor] = useLexicalComposerContext()

  const handleInsertLineBelow = () => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if (!node) return

      const topBlock = node.getTopLevelElementOrThrow()
      const nextSibling = topBlock.getNextSibling()

      //if the next sibling is a paragraph node and it is empty, select it
      if (
        $isParagraphNode(nextSibling) &&
        nextSibling.getTextContentSize() === 0
      ) {
        nextSibling.selectStart()
        return
      }

      const paragraph = $createParagraphNode()
      topBlock.insertAfter(paragraph)
      paragraph.selectStart()
    })
  }

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleInsertLineBelow}
      title="Insert new line below (Ctrl+Enter)"
      aria-label="Insert new line below"
      className={cn(
        "inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/50 hover:text-foreground",
        className
      )}
    >
      <CornerDownLeft className="size-3" />
    </button>
  )
}
