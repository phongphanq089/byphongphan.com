import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $getNodeByKey,
  DecoratorNode,
  type DOMConversionMap,
  type DOMExportOutput,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type Spread,
} from "lexical"
import { Pencil, Trash2 } from "lucide-react"
import { type JSX, useState } from "react"

import { BlockBreakoutButton } from "../components/block-breakout-button"
import { InsertVideoDialog } from "../components/insert-video-dialog"
import type { ImageAlign, ImageSizePreset } from "./image-node"

export interface VideoPayload {
  src: string
  caption?: string
  width?: ImageSizePreset
  align?: ImageAlign
  key?: NodeKey
}

export type SerializedVideoNode = Spread<
  {
    src: string
    caption: string
    width: ImageSizePreset
    align: ImageAlign
  },
  SerializedLexicalNode
>

export class VideoNode extends DecoratorNode<JSX.Element> {
  __src: string
  __caption: string
  __width: ImageSizePreset
  __align: ImageAlign

  static getType(): string {
    return "video"
  }

  static clone(node: VideoNode): VideoNode {
    return new VideoNode(
      node.__src,
      node.__caption,
      node.__width,
      node.__align,
      node.__key
    )
  }

  static importJSON(serializedNode: SerializedVideoNode): VideoNode {
    return $createVideoNode({
      src: serializedNode.src,
      caption: serializedNode.caption,
      width: serializedNode.width,
      align: serializedNode.align,
    })
  }

  static importDOM(): DOMConversionMap | null {
    return {
      video: () => ({
        conversion: (domNode: Node) => {
          const video = domNode as HTMLVideoElement
          const src = video.getAttribute("src") ?? ""
          if (!src) return null
          return {
            node: $createVideoNode({ src }),
          }
        },
        priority: 0,
      }),
    }
  }

  constructor(
    src: string,
    caption = "",
    width: ImageSizePreset = 600,
    align: ImageAlign = "center",
    key?: NodeKey
  ) {
    super(key)
    this.__src = src
    this.__caption = caption
    this.__width = width
    this.__align = align
  }

  exportJSON(): SerializedVideoNode {
    return {
      type: "video",
      version: 1,
      src: this.__src,
      caption: this.__caption,
      width: this.__width,
      align: this.__align,
    }
  }

  exportDOM(): DOMExportOutput {
    const figure = document.createElement("figure")
    figure.setAttribute("data-align", this.__align)
    figure.style.maxWidth =
      this.__width === "full" ? "100%" : `${this.__width}px`
    if (this.__align === "center") {
      figure.style.marginLeft = "auto"
      figure.style.marginRight = "auto"
    } else if (this.__align === "right") {
      figure.style.marginLeft = "auto"
    }

    const video = document.createElement("video")
    video.src = this.__src
    video.controls = true
    video.setAttribute("playsinline", "true")
    figure.appendChild(video)

    if (this.__caption) {
      const figcaption = document.createElement("figcaption")
      figcaption.textContent = this.__caption
      figure.appendChild(figcaption)
    }

    return { element: figure }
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

  update(payload: VideoPayload): void {
    const writable = this.getWritable()
    writable.__src = payload.src
    writable.__caption = payload.caption ?? ""
    writable.__width = payload.width ?? 600
    writable.__align = payload.align ?? "center"
  }

  decorate(): JSX.Element {
    return (
      <VideoBlockComponent
        nodeKey={this.__key}
        src={this.__src}
        caption={this.__caption}
        width={this.__width}
        align={this.__align}
      />
    )
  }
}

interface VideoBlockComponentProps {
  nodeKey: NodeKey
  src: string
  caption: string
  width: ImageSizePreset
  align: ImageAlign
}

function VideoBlockComponent({
  nodeKey,
  src,
  caption,
  width,
  align,
}: VideoBlockComponentProps) {
  const [editor] = useLexicalComposerContext()
  const [editOpen, setEditOpen] = useState(false)

  const alignClass =
    align === "left" ? "mr-auto" : align === "right" ? "ml-auto" : "mx-auto"

  const handleUpdate = (payload: VideoPayload) => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if ($isVideoNode(node)) {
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

  return (
    <>
      <figure
        className={`group relative my-4 flex flex-col ${alignClass}`}
        style={{
          maxWidth: width === "full" ? "100%" : `${width}px`,
        }}
      >
        <video
          src={src}
          controls
          playsInline
          preload="metadata"
          className="h-auto w-full rounded-lg border border-border/60 bg-black"
        />

        {/* Top-right Edit & Delete actions */}
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setEditOpen(true)}
            title="Edit video"
            aria-label="Edit video"
            className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/50 hover:text-foreground"
          >
            <Pencil className="size-3" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleDelete}
            title="Delete video"
            aria-label="Delete video"
            className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-destructive/50 hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </button>
        </div>

        <BlockBreakoutButton
          nodeKey={nodeKey}
          className="absolute right-2 bottom-2 opacity-0 transition-opacity group-hover:opacity-100"
        />

        {caption && (
          <figcaption className="mt-1.5 text-center text-xs text-muted-foreground">
            {caption}
          </figcaption>
        )}
      </figure>

      <InsertVideoDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        initialValues={{ src, caption, width, align }}
        onInsert={handleUpdate}
      />
    </>
  )
}

export function $createVideoNode(payload: VideoPayload): VideoNode {
  return new VideoNode(
    payload.src,
    payload.caption ?? "",
    payload.width ?? 600,
    payload.align ?? "center",
    payload.key
  )
}

export function $isVideoNode(
  node: LexicalNode | null | undefined
): node is VideoNode {
  return node instanceof VideoNode
}
