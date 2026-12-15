import { registerCodeHighlighting, ShikiTokenizer } from "@lexical/code-shiki"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { useEffect } from "react"

export function CodeHighlightPlugin() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark")

    return registerCodeHighlighting(editor, {
      ...ShikiTokenizer,
      defaultTheme: isDark ? "one-dark-pro" : "one-light",
    })
  }, [editor])

  return null
}
