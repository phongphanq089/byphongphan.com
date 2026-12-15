import { $isCodeNode, CodeNode } from "@lexical/code"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { $nodesOfType } from "lexical"
import { ChevronDown, ChevronUp } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

const COLLAPSE_THRESHOLD_PX = 280

interface CodeBlockOverlay {
  key: string
  top: number
  centerX: number
  lineCount: number
  isCollapsed: boolean
}

export function CodeCollapsePlugin() {
  const [editor] = useLexicalComposerContext()
  const [overlays, setOverlays] = useState<CodeBlockOverlay[]>([])
  const userOverridesRef = useRef<Map<string, boolean>>(new Map())

  const syncCodeBlocks = useCallback(() => {
    const rootElem = editor.getRootElement()
    if (!rootElem) {
      setOverlays([])
      return
    }
    const rootRect = rootElem.getBoundingClientRect()

    editor.getEditorState().read(() => {
      const codeNodes = $nodesOfType(CodeNode)
      const nextOverlays: CodeBlockOverlay[] = []
      const activeKeys = new Set<string>()

      for (const node of codeNodes) {
        if (!$isCodeNode(node)) continue
        const key = node.getKey()
        activeKeys.add(key)

        const domElem = editor.getElementByKey(key)
        if (!domElem) continue

        const isTall = domElem.scrollHeight > COLLAPSE_THRESHOLD_PX
        if (!isTall) {
          domElem.classList.remove("lexical-code-collapsed")
          continue
        }

        const override = userOverridesRef.current.get(key)
        const isCollapsed = override ?? true

        domElem.classList.toggle("lexical-code-collapsed", isCollapsed)

        const domRect = domElem.getBoundingClientRect()
        const lineCount = node.getTextContent().split("\n").length

        nextOverlays.push({
          key,
          top: domRect.bottom - rootRect.top - 14,
          centerX: domRect.left - rootRect.left + domRect.width / 2,
          lineCount,
          isCollapsed,
        })
      }

      // Clean up overrides for deleted code blocks
      for (const key of userOverridesRef.current.keys()) {
        if (!activeKeys.has(key)) {
          userOverridesRef.current.delete(key)
        }
      }

      setOverlays(nextOverlays)
    })
  }, [editor])

  useEffect(() => {
    let rafId = 0
    const scheduleSync = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(syncCodeBlocks)
    }

    scheduleSync()
    const unregister = editor.registerUpdateListener(() => {
      scheduleSync()
    })

    const resizeObserver = new ResizeObserver(() => {
      scheduleSync()
    })
    const rootElem = editor.getRootElement()
    if (rootElem) {
      resizeObserver.observe(rootElem)
    }

    window.addEventListener("resize", scheduleSync)
    return () => {
      cancelAnimationFrame(rafId)
      unregister()
      resizeObserver.disconnect()
      window.removeEventListener("resize", scheduleSync)
    }
  }, [editor, syncCodeBlocks])

  const toggleCollapse = (key: string, currentCollapsed: boolean) => {
    const nextCollapsed = !currentCollapsed
    userOverridesRef.current.set(key, nextCollapsed)
    const domElem = editor.getElementByKey(key)
    if (domElem) {
      domElem.classList.toggle("lexical-code-collapsed", nextCollapsed)
    }
    requestAnimationFrame(syncCodeBlocks)
  }

  if (overlays.length === 0) return null

  return (
    <>
      {overlays.map((item) => (
        <button
          key={item.key}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => toggleCollapse(item.key, item.isCollapsed)}
          style={{
            top: item.top,
            left: item.centerX,
            transform: "translateX(-50%)",
          }}
          className="pointer-events-auto absolute z-10 inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/95 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur-xs transition-colors hover:border-primary/50 hover:text-foreground"
        >
          {item.isCollapsed ? (
            <>
              <ChevronDown className="size-3" />
              <span>Show more ({item.lineCount} lines)</span>
            </>
          ) : (
            <>
              <ChevronUp className="size-3" />
              <span>Show less</span>
            </>
          )}
        </button>
      ))}
    </>
  )
}
