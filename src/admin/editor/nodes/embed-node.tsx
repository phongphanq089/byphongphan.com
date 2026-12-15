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
import { ExternalLink, Pencil, Trash2 } from "lucide-react"
import { type JSX, useEffect, useState } from "react"

import { BlockBreakoutButton } from "../components/block-breakout-button"
import { InsertEmbedDialog } from "../components/insert-embed-dialog"
import { EMBED_META, type EmbedProvider, parseEmbedUrl } from "../utils/embed"

export interface EmbedPayload {
  provider: EmbedProvider
  url: string
  key?: NodeKey
}

export type SerializedEmbedNode = Spread<
  {
    provider: EmbedProvider
    url: string
  },
  SerializedLexicalNode
>

export class EmbedNode extends DecoratorNode<JSX.Element> {
  __provider: EmbedProvider
  __url: string

  static getType(): string {
    return "embed"
  }

  static clone(node: EmbedNode): EmbedNode {
    return new EmbedNode(node.__provider, node.__url, node.__key)
  }

  static importJSON(serializedNode: SerializedEmbedNode): EmbedNode {
    return $createEmbedNode({
      provider: serializedNode.provider,
      url: serializedNode.url,
    })
  }

  constructor(provider: EmbedProvider, url: string, key?: NodeKey) {
    super(key)
    this.__provider = provider
    this.__url = url
  }

  exportJSON(): SerializedEmbedNode {
    return {
      type: "embed",
      version: 1,
      provider: this.__provider,
      url: this.__url,
    }
  }

  exportDOM(): DOMExportOutput {
    const parsed = parseEmbedUrl(this.__provider, this.__url)
    const wrapper = document.createElement("div")
    wrapper.setAttribute("data-embed-provider", this.__provider)

    if (parsed) {
      const iframe = document.createElement("iframe")
      iframe.src = parsed.embedUrl
      iframe.setAttribute("allowfullscreen", "true")
      iframe.style.width = "100%"
      iframe.style.border = "0"
      wrapper.appendChild(iframe)
    } else {
      const link = document.createElement("a")
      link.href = this.__url
      link.textContent = this.__url
      wrapper.appendChild(link)
    }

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

  update(payload: EmbedPayload): void {
    const writable = this.getWritable()
    writable.__provider = payload.provider
    writable.__url = payload.url
  }

  decorate(): JSX.Element {
    return (
      <EmbedBlockComponent
        nodeKey={this.__key}
        provider={this.__provider}
        url={this.__url}
      />
    )
  }
}

interface EmbedBlockComponentProps {
  nodeKey: NodeKey
  provider: EmbedProvider
  url: string
}

function EmbedBlockComponent({
  nodeKey,
  provider,
  url,
}: EmbedBlockComponentProps) {
  const [editor] = useLexicalComposerContext()
  const [editOpen, setEditOpen] = useState(false)
  const [tweetHeight, setTweetHeight] = useState(460)

  const parsed = parseEmbedUrl(provider, url)
  const meta = EMBED_META[provider]

  useEffect(() => {
    if (provider !== "tweet" || !parsed) return

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== "https://platform.twitter.com" ||
        typeof event.data !== "object" ||
        event.data === null
      ) {
        return
      }
      const payload = event.data as {
        "twttr.embed"?: {
          method?: string
          params?: Array<{ height?: number }>
        }
      }
      const embedEvent = payload["twttr.embed"]
      if (embedEvent?.method === "twttr.private.resize") {
        const nextHeight = embedEvent.params?.[0]?.height
        if (typeof nextHeight === "number" && nextHeight > 100) {
          setTweetHeight(nextHeight)
        }
      }
    }

    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [provider, parsed])

  const handleUpdate = (payload: EmbedPayload) => {
    editor.update(() => {
      const node = $getNodeByKey(nodeKey)
      if ($isEmbedNode(node)) {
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
      <div className="group relative my-4 overflow-hidden rounded-xl border border-border/70 bg-muted/20">
        <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-3.5 py-2 pr-16 text-[11px] text-muted-foreground">
          <span className="font-medium text-foreground/90">{meta.label}</span>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-foreground"
          >
            <span className="max-w-[260px] truncate">{url}</span>
            <ExternalLink className="size-3 shrink-0" />
          </a>
        </div>

        {parsed ? (
          provider === "tweet" ? (
            <div className="flex justify-center bg-background/40 px-3 py-4">
              <div className="w-full max-w-[550px] overflow-hidden rounded-[14px]">
                <iframe
                  src={parsed.embedUrl}
                  title={meta.label}
                  style={{ height: `${tweetHeight}px` }}
                  className="-m-px block w-[calc(100%+2px)] border-0 bg-transparent"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          ) : (
            <iframe
              src={parsed.embedUrl}
              title={meta.label}
              className={
                provider === "youtube"
                  ? "block aspect-video w-full border-0 bg-black"
                  : "block h-[420px] w-full border-0 bg-background"
              }
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          )
        ) : (
          <div className="p-4 text-xs text-muted-foreground">
            Invalid {meta.label} URL: {url}
          </div>
        )}

        {/* Top-right Edit & Delete actions */}
        <div className="absolute top-1.5 right-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setEditOpen(true)}
            title="Edit embed URL"
            aria-label="Edit embed URL"
            className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/50 hover:text-foreground"
          >
            <Pencil className="size-3" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleDelete}
            title="Delete embed"
            aria-label="Delete embed"
            className="inline-flex size-6 items-center justify-center rounded-md border border-border/70 bg-background/90 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-destructive/50 hover:text-destructive"
          >
            <Trash2 className="size-3" />
          </button>
        </div>

        <BlockBreakoutButton
          nodeKey={nodeKey}
          className="absolute right-2 bottom-2 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </div>

      <InsertEmbedDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        provider={provider}
        mode="edit"
        initialUrl={url}
        onInsert={handleUpdate}
      />
    </>
  )
}

export function $createEmbedNode(payload: EmbedPayload): EmbedNode {
  return new EmbedNode(payload.provider, payload.url, payload.key)
}

export function $isEmbedNode(
  node: LexicalNode | null | undefined
): node is EmbedNode {
  return node instanceof EmbedNode
}
