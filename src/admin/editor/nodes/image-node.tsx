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
import { InsertImageDialog } from "../components/insert-image-dialog"

export type ImageSizePreset = 320 | 600 | 900 | "full"
export type ImageAlign = "left" | "center" | "right"

export interface ImagePayload {
  src: string
  altText?: string
  caption?: string
  width?: ImageSizePreset
  align?: ImageAlign
  key?: NodeKey
}

export type SerializedImageNode = Spread<
  {
    src: string
    altText: string
    caption: string
    width: ImageSizePreset
    align: ImageAlign
  },
  SerializedLexicalNode
>

export class ImageNode extends DecoratorNode<JSX.Element> {
  __src: string
  __altText: string
  __caption: string
  __width: ImageSizePreset
  __align: ImageAlign

  static getType(): string {
    return "image"
  }

  static clone(node: ImageNode): ImageNode {
    return new ImageNode(
      node.__src,
      node.__altText,
      node.__caption,
      node.__width,
      node.__align,
      node.__key
    )
  }

  static importJSON(serializedNode: SerializedImageNode): ImageNode {
    return $createImageNode({
      src: serializedNode.src,
      altText: serializedNode.altText,
      caption: serializedNode.caption,
      width: serializedNode.width,
      align: serializedNode.align,
    })
  }

  static importDOM(): DOMConversionMap | null {
    return {
      img: () => ({
        conversion: (domNode: Node) => {
          const img = domNode as HTMLImageElement
          return {
            node: $createImageNode({
              src: img.getAttribute("src") ?? "",
              altText: img.getAttribute("alt") ?? "",
            }),
          }
        },
        priority: 0,
      }),
    }
  }

  constructor(
    src: string,
    altText = "",
    caption = "",
    width: ImageSizePreset = 600,
    align: ImageAlign = "center",
    key?: NodeKey
  ) {
    super(key)
    this.__src = src
    this.__altText = altText
    this.__caption = caption
    this.__width = width
    this.__align = align
  }

  exportJSON(): SerializedImageNode {
    return {
      type: "image",
      version: 1,
      src: this.__src,
      altText: this.__altText,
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

    const img = document.createElement("img")
    img.src = this.__src
    img.alt = this.__altText
    figure.appendChild(img)

    if (this.__caption) {
      const figcaption = document.createElement("figcaption")
      figcaption.textContent = this.__caption
      figure.appendChild(figcaption)
    }

    return { element: figure }
  }

  createDOM(): HTMLElement {
    const div = document.createElement("div")
    return div
  }

  updateDOM(): false {
    return false
  }

  isInline(): boolean {
    return false
  }

  update(payload: ImagePayload): void {
    const writable = this.getWritable()
    writable.__src = payload.src
    writable.__altText = payload.altText ?? ""
    writable.__caption = payload.caption ?? ""
    writable.__width = payload.width ?? 600
    writable.__align = payload.align ?? "center"
  }

  decorate(): JSX.Element {
    return (
      <ImageBlockComponent
        nodeKey={this.__key}
        src={this.__src}
        altText={this.__altText}
        caption={this.__caption}
        width={this.__width}
        align={this.__align}
      />
    )
  }
}

interface ImageBlockComponentProps {
  nodeKey: NodeKey
  src: string
  altText: string
  caption: string
  width: ImageSizePreset
  align: ImageAlign
}

function ImageBlockComponent({
  nodeKey,
  src,
  altText,
  caption,
  width,
  align,
}: ImageBlockComponentProps) {
  const [editor] = useLexicalComposerContext()
  const [editOpen, setEditOpen] = useState(false)

  const alignClass =
    align === "left" ? "mr-auto" : align === "right" ? "ml-auto" : "mx-auto"

  const handleUpdate = (payload: ImagePayload) => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if ($isImageNode(node)) {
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
        <img
          src={src}
          alt={altText}
          onDoubleClick={() => setEditOpen(true)}
          className="h-auto w-full rounded-lg border border-border/60 object-cover"
        />

        {/* Top-right Edit & Delete actions on hover */}
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setEditOpen(true)}
            title="Edit image"
            aria-label="Edit image"
            className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/50 hover:text-foreground"
          >
            <Pencil className="size-3" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleDelete}
            title="Delete image"
            aria-label="Delete image"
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

      <InsertImageDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        initialValues={{ src, altText, caption, width, align }}
        onInsert={handleUpdate}
      />
    </>
  )
}

export function $createImageNode(payload: ImagePayload): ImageNode {
  return new ImageNode(
    payload.src,
    payload.altText ?? "",
    payload.caption ?? "",
    payload.width ?? 600,
    payload.align ?? "center",
    payload.key
  )
}

export function $isImageNode(
  node: LexicalNode | null | undefined
): node is ImageNode {
  return node instanceof ImageNode
}
