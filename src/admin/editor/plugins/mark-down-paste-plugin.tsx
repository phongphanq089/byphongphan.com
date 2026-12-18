import {
  $generateNodesFromMarkdownString,
  TRANSFORMERS,
} from "@lexical/markdown"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_LOW,
  PASTE_COMMAND,
} from "lexical"
import { useEffect } from "react"

// Only parse the pasted text if it appears to be Markdown.
const MARKDOWN_PATTERN =
  /(^#{1,6}\s|^\s*[-*+]\s|^\s*\d+\.\s|^\s*>\s|```|\*\*[^*]+\*\*|`[^`]+`)/m

export function MarkdownPastePlugin() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return editor.registerCommand(
      PASTE_COMMAND,
      (event) => {
        if (!(event instanceof ClipboardEvent) || !event.clipboardData) {
          return false
        }

        // If the clipboard already has HTML rich-text (copy from web/Word), let Lexical handle it
        const html = event.clipboardData.getData("text/html")
        const plainText = event.clipboardData.getData("text/plain")

        if (html || !plainText || !MARKDOWN_PATTERN.test(plainText)) {
          return false
        }

        event.preventDefault()

        editor.update(() => {
          const selection = $getSelection()
          if (!$isRangeSelection(selection)) return

          const nodes = $generateNodesFromMarkdownString(
            plainText,
            TRANSFORMERS
          )
          selection.insertNodes(nodes)
        })

        return true
      },
      COMMAND_PRIORITY_LOW
    )
  }, [editor])

  return null
}
