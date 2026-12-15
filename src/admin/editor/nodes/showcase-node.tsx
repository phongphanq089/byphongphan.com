import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $getNodeByKey,
  DecoratorNode,
  type DOMExportOutput,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type Spread,
} from "lexical"
import { AppWindow, Pencil, RotateCcw, Trash2 } from "lucide-react"
import { type JSX, useEffect, useState } from "react"

import { getBlogDemoById } from "@/content/blog-demos"
import type { BlogDemoEntry } from "@/content/blog-demos/types"

import { BlockBreakoutButton } from "../components/block-breakout-button"
import { InsertShowcaseDialog } from "../components/insert-showcase-dialog"

export interface ShowcasePayload {
  demoId: string
  title?: string
  key?: NodeKey
}

export type SerializedShowcaseNode = Spread<
  {
    demoId: string
    title?: string
  },
  SerializedLexicalNode
>

export class ShowcaseNode extends DecoratorNode<JSX.Element> {
  __demoId: string
  __title?: string

  static getType(): string {
    return "showcase"
  }

  static clone(node: ShowcaseNode): ShowcaseNode {
    return new ShowcaseNode(node.__demoId, node.__title, node.__key)
  }

  static importJSON(serializedNode: SerializedShowcaseNode): ShowcaseNode {
    return $createShowcaseNode({
      demoId: serializedNode.demoId,
      title: serializedNode.title,
    })
  }

  constructor(demoId: string, title?: string, key?: NodeKey) {
    super(key)
    this.__demoId = demoId
    this.__title = title
  }

  exportJSON(): SerializedShowcaseNode {
    return {
      type: "showcase",
      version: 1,
      demoId: this.__demoId,
      ...(this.__title ? { title: this.__title } : {}),
    }
  }

  exportDOM(): DOMExportOutput {
    const wrapper = document.createElement("div")
    wrapper.setAttribute("data-showcase-demo", this.__demoId)
    if (this.__title) {
      wrapper.setAttribute("data-showcase-title", this.__title)
    }
    wrapper.textContent =
      this.__title || `Interactive Showcase: ${this.__demoId}`
    return { element: wrapper }
  }

  createDOM(): HTMLElement {
    return document.createElement("div")
  }

  updateDOM(): false {
    return false
  }

  isInline(): boolean {
    return false
  }

  update(payload: ShowcasePayload): void {
    const writable = this.getWritable()
    writable.__demoId = payload.demoId
    writable.__title = payload.title
  }

  decorate(): JSX.Element {
    return (
      <ShowcaseBlockComponent
        nodeKey={this.__key}
        demoId={this.__demoId}
        title={this.__title}
      />
    )
  }
}

interface ShowcaseBlockComponentProps {
  nodeKey: NodeKey
  demoId: string
  title?: string
}

function ShowcaseBlockComponent({
  nodeKey,
  demoId,
  title,
}: ShowcaseBlockComponentProps) {
  const [editor] = useLexicalComposerContext()
  const [isEditable, setIsEditable] = useState(() => editor.isEditable())
  const [editOpen, setEditOpen] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    return editor.registerEditableListener((editable) => {
      setIsEditable(editable)
    })
  }, [editor])

  const demo = getBlogDemoById(demoId)

  const handleUpdate = (payload: ShowcasePayload) => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if ($isShowcaseNode(node)) {
        node.update(payload)
      }
    })
  }

  const handleDelete = () => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if (node) {
        node.remove()
      }
    })
  }

  const displayTitle = title || demo?.title || demoId

  return (
    <>
      <div
        contentEditable={false}
        className="group relative my-5 overflow-hidden rounded-xl border border-border/70 bg-muted/20 select-none"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-muted/30 px-3.5 py-2 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <AppWindow className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate font-medium text-foreground">
              {displayTitle}
            </span>
            {demo && (
              <span className="hidden rounded border border-border/70 bg-background/70 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase sm:inline-block">
                {demo.category}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {demo && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setResetKey((k) => k + 1)}
                title="Replay / reset demo"
                aria-label="Replay or reset demo"
                className="inline-flex h-6 items-center gap-1 rounded-md border border-border/70 bg-background/80 px-2 text-[11px] text-muted-foreground transition-colors hover:border-border hover:text-foreground"
              >
                <RotateCcw className="size-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            {isEditable && (
              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setEditOpen(true)}
                  title="Edit showcase"
                  aria-label="Edit showcase"
                  className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  <Pencil className="size-3" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleDelete}
                  title="Delete showcase"
                  aria-label="Delete showcase"
                  className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs transition-colors hover:border-destructive/50 hover:text-destructive"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Stage — stopPropagation keeps clicks inside the demo from moving editor selection */}
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="bg-background/40 select-auto"
        >
          {demo ? (
            <ShowcaseStage key={`${demo.id}-${resetKey}`} demo={demo} />
          ) : (
            <div className="p-6 text-center text-xs text-muted-foreground">
              Blog demo &ldquo;<code className="font-mono">{demoId}</code>
              &rdquo; was not found in{" "}
              <code className="font-mono">src/content/blog-demos</code>.
            </div>
          )}
        </div>

        {isEditable && (
          <BlockBreakoutButton
            nodeKey={nodeKey}
            className="absolute right-2 bottom-2 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}
      </div>

      {isEditable && (
        <InsertShowcaseDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode="edit"
          initialDemoId={demoId}
          initialTitle={title ?? ""}
          onInsert={handleUpdate}
        />
      )}
    </>
  )
}

function ShowcaseStage({ demo }: { demo: BlogDemoEntry }) {
  if (demo.kind === "comparison") {
    const Bad = demo.BadComponent
    const Good = demo.GoodComponent

    return (
      <div className="grid grid-cols-1 divide-y divide-border/60 md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* Bad / Don't Column */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-border/50 bg-rose-500/[0.04] px-3.5 py-2">
            <span className="size-2 rounded-full bg-rose-500" />
            <span className="text-[11px] font-semibold text-rose-500">
              {demo.badLabel ?? "Bad"}
            </span>
          </div>
          <div className="flex min-h-[180px] flex-1 items-center justify-center p-5">
            {Bad ? (
              <Bad />
            ) : (
              <span className="text-xs text-muted-foreground">
                Missing BadComponent
              </span>
            )}
          </div>
          {demo.badDescription && (
            <p className="border-t border-border/40 bg-muted/20 px-3.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
              {demo.badDescription}
            </p>
          )}
        </div>

        {/* Good / Do Column */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-border/50 bg-emerald-500/[0.04] px-3.5 py-2">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-semibold text-emerald-500">
              {demo.goodLabel ?? "Good"}
            </span>
          </div>
          <div className="flex min-h-[180px] flex-1 items-center justify-center p-5">
            {Good ? (
              <Good />
            ) : (
              <span className="text-xs text-muted-foreground">
                Missing GoodComponent
              </span>
            )}
          </div>
          {demo.goodDescription && (
            <p className="border-t border-border/40 bg-muted/20 px-3.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
              {demo.goodDescription}
            </p>
          )}
        </div>
      </div>
    )
  }

  const Single = demo.Component
  return (
    <div className="flex min-h-[200px] items-center justify-center p-6">
      {Single ? (
        <Single />
      ) : (
        <span className="text-xs text-muted-foreground">Missing Component</span>
      )}
    </div>
  )
}

export function $createShowcaseNode(payload: ShowcasePayload): ShowcaseNode {
  return new ShowcaseNode(payload.demoId, payload.title, payload.key)
}

export function $isShowcaseNode(
  node: LexicalNode | null | undefined
): node is ShowcaseNode {
  return node instanceof ShowcaseNode
}
