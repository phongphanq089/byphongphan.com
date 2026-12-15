/* eslint-disable react-hooks/set-state-in-effect */
import { $createCodeNode, $isCodeNode } from "@lexical/code"
import {
  $createListItemNode,
  $createListNode,
  $isListNode,
} from "@lexical/list"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { DraggableBlockPlugin_EXPERIMENTAL } from "@lexical/react/LexicalDraggableBlockPlugin"
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
} from "@lexical/rich-text"
import {
  $createParagraphNode,
  $createTextNode,
  $getNearestNodeFromDOMNode,
  $getRoot,
  $isDecoratorNode,
  $isElementNode,
  $isParagraphNode,
  $parseSerializedNode,
  type ElementNode,
  type LexicalEditor,
  type LexicalNode,
} from "lexical"
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clipboard,
  Code2,
  Copy,
  GripVertical,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Plus,
  Quote,
  Repeat2,
  Trash2,
  Type,
} from "lucide-react"
import {
  type ComponentType,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"

import { cn } from "../utils/cn"

type TargetBlockType =
  | "paragraph"
  | "h1"
  | "h2"
  | "h3"
  | "quote"
  | "code"
  | "bullet"
  | "number"
  | "check"

const TURN_INTO_OPTIONS: ReadonlyArray<{
  type: TargetBlockType
  label: string
  icon: ComponentType<{ className?: string }>
}> = [
  { type: "paragraph", label: "Text", icon: Type },
  { type: "h1", label: "Heading 1", icon: Heading1 },
  { type: "h2", label: "Heading 2", icon: Heading2 },
  { type: "h3", label: "Heading 3", icon: Heading3 },
  { type: "bullet", label: "Bullet List", icon: List },
  { type: "number", label: "Numbered List", icon: ListOrdered },
  { type: "check", label: "Checklist", icon: CheckSquare },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "code", label: "Code Block", icon: Code2 },
]

function getTopLevelNode(node: LexicalNode): LexicalNode {
  let topNode = node
  while (topNode.getParent() && topNode.getParent() !== $getRoot()) {
    topNode = topNode.getParentOrThrow()
  }
  return topNode
}

function getBlockInfo(
  editor: LexicalEditor,
  element: HTMLElement | null
): { type: string; label: string; convertible: boolean } {
  const fallback = { type: "paragraph", label: "Text", convertible: true }
  if (!element) return fallback

  let info = fallback
  try {
    editor.read(() => {
      const node = $getNearestNodeFromDOMNode(element)
      if (!node) return
      const topNode = getTopLevelNode(node)

      if ($isHeadingNode(topNode)) {
        const tag = topNode.getTag()
        info = {
          type: tag,
          label:
            tag === "h1"
              ? "Heading 1"
              : tag === "h2"
                ? "Heading 2"
                : "Heading 3",
          convertible: true,
        }
      } else if ($isListNode(topNode)) {
        const listType = topNode.getListType()
        info = {
          type: listType,
          label:
            listType === "check"
              ? "Checklist"
              : listType === "number"
                ? "Numbered List"
                : "Bullet List",
          convertible: true,
        }
      } else if ($isQuoteNode(topNode)) {
        info = { type: "quote", label: "Quote", convertible: true }
      } else if ($isCodeNode(topNode)) {
        info = { type: "code", label: "Code Block", convertible: true }
      } else if ($isParagraphNode(topNode)) {
        info = { type: "paragraph", label: "Text", convertible: true }
      } else {
        const type = topNode.getType()
        const CUSTOM_LABELS: Record<string, string> = {
          "layout-container": "Columns",
          "collapsible-container": "Toggle",
          image: "Image",
          video: "Video",
          embed: "Embed",
          horizontalrule: "Divider",
        }
        info = {
          type,
          label: CUSTOM_LABELS[type] ?? type.toUpperCase(),
          convertible: false,
        }
      }
    })
  } catch {
    // Ignore transient DOM lookup misses during HMR or rapid edits
  }
  return info
}

function transformBlock(
  editor: LexicalEditor,
  element: HTMLElement,
  targetType: TargetBlockType
) {
  editor.update(() => {
    const node = $getNearestNodeFromDOMNode(element)
    if (!node) return
    const topNode = getTopLevelNode(node)
    if ($isDecoratorNode(topNode) || !$isElementNode(topNode)) return

    // Convert CodeNode or ListNode cleanly to preserve plain text/children
    const children: LexicalNode[] = []
    if ($isCodeNode(topNode)) {
      const text = topNode.getTextContent()
      if (text) children.push($createTextNode(text))
    } else if ($isListNode(topNode)) {
      for (const item of topNode.getChildren()) {
        if ($isElementNode(item)) {
          children.push(...item.getChildren())
        } else {
          children.push(item)
        }
      }
    } else {
      children.push(...topNode.getChildren())
    }

    let newNode: ElementNode
    if (targetType === "h1" || targetType === "h2" || targetType === "h3") {
      newNode = $createHeadingNode(targetType)
      newNode.append(...children)
    } else if (targetType === "quote") {
      newNode = $createQuoteNode()
      newNode.append(...children)
    } else if (targetType === "code") {
      newNode = $createCodeNode()
      const plainText = topNode.getTextContent()
      if (plainText) newNode.append($createTextNode(plainText))
    } else if (
      targetType === "bullet" ||
      targetType === "number" ||
      targetType === "check"
    ) {
      const list = $createListNode(targetType)
      const item = $createListItemNode()
      item.append(...children)
      list.append(item)
      newNode = list
    } else {
      newNode = $createParagraphNode()
      newNode.append(...children)
    }

    topNode.replace(newNode)
    newNode.select()
  })
}

export function DraggableBlockPlugin({
  anchorElem,
}: {
  anchorElem: HTMLElement | null
}): JSX.Element | null {
  const [editor] = useLexicalComposerContext()
  const menuRef = useRef<HTMLDivElement>(null)
  const targetLineRef = useRef<HTMLDivElement>(null)
  const [draggableElement, setDraggableElement] = useState<HTMLElement | null>(
    null
  )
  const [menuTargetElement, setMenuTargetElement] =
    useState<HTMLElement | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [turnIntoOpen, setTurnIntoOpen] = useState(false)
  const [turnIntoUpward, setTurnIntoUpward] = useState(false)
  const turnIntoRowRef = useRef<HTMLDivElement>(null)
  const [menuPos, setMenuPos] = useState<{
    top: number
    left: number
    openUpward: boolean
  } | null>(null)

  const blockInfo = useMemo(() => {
    if (!menuOpen || !menuTargetElement) {
      return { type: "paragraph", label: "Text", convertible: true }
    }
    return getBlockInfo(editor, menuTargetElement)
  }, [editor, menuTargetElement, menuOpen])

  const isOnMenu = useCallback((element: HTMLElement) => {
    return (
      !!element.closest(".draggable-block-menu") ||
      !!element.closest("[data-draggable-popover]") ||
      !!element.closest("[data-draggable-menu]")
    )
  }, [])

  useEffect(() => {
    if (!menuOpen) {
      setTurnIntoOpen(false)
      return
    }

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        !target.closest(".draggable-block-menu") &&
        !target.closest("[data-draggable-popover]")
      ) {
        setMenuOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [menuOpen])

  const handleToggleMenu = (e: ReactMouseEvent) => {
    e.stopPropagation()
    if (menuOpen) {
      setMenuOpen(false)
      return
    }
    if (!draggableElement) return
    const rect = menuRef.current?.getBoundingClientRect()
    if (rect) {
      const openUpward = rect.top + 260 > window.innerHeight
      setMenuPos({
        top: openUpward ? rect.bottom : rect.top,
        left: rect.right + 6,
        openUpward,
      })
    }
    setMenuTargetElement(draggableElement)
    setMenuOpen(true)
  }

  if (!anchorElem) {
    return null
  }

  const runOnTopNode = (
    callback: (topNode: LexicalNode) => void,
    targetElem: HTMLElement | null,
    closeMenu = true
  ) => {
    if (!targetElem) return
    editor.update(() => {
      const node = $getNearestNodeFromDOMNode(targetElem)
      if (!node) return
      callback(getTopLevelNode(node))
    })
    if (closeMenu) setMenuOpen(false)
  }

  const handleQuickInsert = (e: ReactMouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    const insertBefore = e.altKey || e.ctrlKey
    runOnTopNode(
      (topNode) => {
        const p = $createParagraphNode()
        if (insertBefore) {
          topNode.insertBefore(p)
        } else {
          topNode.insertAfter(p)
        }
        p.select()
      },
      draggableElement,
      false
    )
  }

  const handleDuplicate = () => {
    runOnTopNode((topNode) => {
      const clone = $parseSerializedNode(topNode.exportJSON())
      topNode.insertAfter(clone)
      if ($isElementNode(clone)) clone.select()
    }, menuTargetElement)
  }

  const handleDelete = () => {
    runOnTopNode((topNode) => {
      topNode.remove()
    }, menuTargetElement)
  }

  const handleCopyText = () => {
    if (!menuTargetElement) return
    let text = ""
    editor.read(() => {
      const node = $getNearestNodeFromDOMNode(menuTargetElement)
      if (node) text = getTopLevelNode(node).getTextContent()
    })
    if (text) {
      void navigator.clipboard.writeText(text).catch(() => {})
    }
    setMenuOpen(false)
  }

  const handleMove = (direction: "up" | "down") => {
    runOnTopNode((topNode) => {
      const sibling =
        direction === "up"
          ? topNode.getPreviousSibling()
          : topNode.getNextSibling()
      if (!sibling) return
      if (direction === "up") {
        sibling.insertBefore(topNode)
      } else {
        sibling.insertAfter(topNode)
      }
      if ($isElementNode(topNode)) topNode.select()
    }, menuTargetElement)
  }

  const handleTransform = (targetType: TargetBlockType) => {
    if (!menuTargetElement) return
    transformBlock(editor, menuTargetElement, targetType)
    setMenuOpen(false)
  }

  return (
    <DraggableBlockPlugin_EXPERIMENTAL
      anchorElem={anchorElem}
      menuRef={menuRef}
      targetLineRef={targetLineRef}
      isOnMenu={isOnMenu}
      onElementChanged={(elem) => {
        if (!menuOpen) setDraggableElement(elem)
      }}
      menuComponent={
        <div
          ref={menuRef}
          data-draggable-menu
          data-menu-open={menuOpen ? "true" : "false"}
          className={cn(
            "draggable-block-menu group/drag absolute top-0 left-0 z-20 flex items-center gap-0.5 rounded-md border border-border/50 bg-background/90 p-0.5 shadow-sm backdrop-blur-md transition-opacity duration-150",
            menuOpen && "opacity-100 ring-1 ring-primary/30"
          )}
        >
          <button
            type="button"
            title="Click to add block below (Alt+click to add above)"
            draggable={false}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={handleQuickInsert}
            className="flex size-5 cursor-pointer items-center justify-center rounded-xs text-muted-foreground/75 transition-colors hover:bg-muted hover:text-foreground active:scale-95"
          >
            <Plus className="size-3.5" />
          </button>

          <button
            type="button"
            title="Drag to reorder · Click for block actions"
            draggable={false}
            onClick={handleToggleMenu}
            className="flex size-5 cursor-grab items-center justify-center rounded-xs text-muted-foreground/75 transition-colors hover:bg-muted hover:text-foreground active:scale-95 active:cursor-grabbing"
          >
            <GripVertical className="size-3.5" />
          </button>

          {menuOpen &&
            menuPos &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                data-draggable-popover
                style={{
                  position: "fixed",
                  left: menuPos.left,
                  ...(menuPos.openUpward
                    ? { bottom: window.innerHeight - menuPos.top }
                    : { top: menuPos.top }),
                }}
                className="z-50 w-56 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-1 flex items-center justify-between gap-2 border-b border-border/60 px-2 py-1 text-xs text-muted-foreground">
                  <span className="text-[10px] font-semibold tracking-wider whitespace-nowrap uppercase">
                    Block Actions
                  </span>
                  <span className="shrink-0 rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap text-primary">
                    {blockInfo.label}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <button
                    type="button"
                    onMouseEnter={() => setTurnIntoOpen(false)}
                    onClick={handleDuplicate}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <Copy className="size-3.5 text-muted-foreground" />
                    <span>Duplicate</span>
                  </button>

                  <button
                    type="button"
                    onMouseEnter={() => setTurnIntoOpen(false)}
                    onClick={handleCopyText}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <Clipboard className="size-3.5 text-muted-foreground" />
                    <span>Copy text</span>
                  </button>

                  <button
                    type="button"
                    onMouseEnter={() => setTurnIntoOpen(false)}
                    onClick={() => handleMove("up")}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <ChevronUp className="size-3.5 text-muted-foreground" />
                    <span>Move up</span>
                  </button>

                  <button
                    type="button"
                    onMouseEnter={() => setTurnIntoOpen(false)}
                    onClick={() => handleMove("down")}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                    <span>Move down</span>
                  </button>

                  {blockInfo.convertible && (
                    <div
                      ref={turnIntoRowRef}
                      className="relative"
                      onMouseEnter={() => {
                        const rowRect =
                          turnIntoRowRef.current?.getBoundingClientRect()
                        setTurnIntoUpward(
                          rowRect
                            ? rowRect.top + 320 > window.innerHeight
                            : false
                        )
                        setTurnIntoOpen(true)
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const rowRect =
                            turnIntoRowRef.current?.getBoundingClientRect()
                          setTurnIntoUpward(
                            rowRect
                              ? rowRect.top + 320 > window.innerHeight
                              : false
                          )
                          setTurnIntoOpen(true)
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-accent",
                          turnIntoOpen && "bg-accent"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Repeat2 className="size-3.5 text-muted-foreground" />
                          <span>Turn into</span>
                        </span>
                        <ChevronRight className="size-3.5 text-muted-foreground" />
                      </button>

                      {turnIntoOpen && (
                        <div
                          className={cn(
                            "absolute left-full z-50 ml-1.5 max-h-[calc(100vh-16px)] w-44 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl",
                            turnIntoUpward ? "bottom-0" : "top-0"
                          )}
                        >
                          <div className="space-y-0.5">
                            {TURN_INTO_OPTIONS.map((opt) => {
                              const Icon = opt.icon
                              const isActive = opt.type === blockInfo.type
                              return (
                                <button
                                  key={opt.type}
                                  type="button"
                                  onClick={() => handleTransform(opt.type)}
                                  className={cn(
                                    "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-accent",
                                    isActive
                                      ? "bg-primary/10 font-medium text-primary"
                                      : "text-foreground"
                                  )}
                                >
                                  <span className="flex items-center gap-2">
                                    <Icon className="size-3.5 text-muted-foreground" />
                                    <span>{opt.label}</span>
                                  </span>
                                  {isActive && (
                                    <span className="text-[10px]">●</span>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="my-1 h-px bg-border/60" />

                  <button
                    type="button"
                    onMouseEnter={() => setTurnIntoOpen(false)}
                    onClick={handleDelete}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>,
              document.body
            )}
        </div>
      }
      targetLineComponent={
        <div
          ref={targetLineRef}
          className="draggable-block-target-line pointer-events-none absolute top-0 left-0 z-20"
        />
      }
    />
  )
}
