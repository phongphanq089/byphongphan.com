/* eslint-disable react-hooks/set-state-in-effect */
import { Figma, Share2, Video } from "lucide-react"
import { useEffect, useState } from "react"

import type { EmbedPayload } from "../nodes/embed-node"
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "../ui"
import { EMBED_META, type EmbedProvider, parseEmbedUrl } from "../utils/embed"

const PROVIDER_ICONS: Record<
  EmbedProvider,
  { icon: typeof Video; className: string }
> = {
  youtube: { icon: Video, className: "text-red-400" },
  figma: { icon: Figma, className: "text-purple-400" },
  tweet: { icon: Share2, className: "text-sky-400" },
}

interface InsertEmbedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  provider: EmbedProvider
  mode?: "insert" | "edit"
  initialUrl?: string
  onInsert: (payload: EmbedPayload) => void
}

export function InsertEmbedDialog({
  open,
  onOpenChange,
  provider,
  mode = "insert",
  initialUrl = "",
  onInsert,
}: InsertEmbedDialogProps) {
  const [url, setUrl] = useState(initialUrl)

  useEffect(() => {
    if (open) {
      setUrl(initialUrl)
    }
  }, [open, initialUrl])

  const meta = EMBED_META[provider]
  const { icon: Icon, className: iconClassName } = PROVIDER_ICONS[provider]
  const parsed = parseEmbedUrl(provider, url)
  const hasInput = url.trim().length > 0

  const handleConfirm = () => {
    if (!parsed) return
    onInsert({ provider, url: parsed.url })
    setUrl("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-4 sm:max-w-lg">
        <DialogHeader className="flex-row items-center gap-3 pr-8">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40">
            <Icon className={`size-4 ${iconClassName}`} />
          </div>
          <div>
            <DialogTitle className="text-base">
              {mode === "edit" ? `Edit ${meta.label}` : meta.title}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {meta.description}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="lexical-embed-url" className="text-xs">
            {meta.label} URL
          </Label>
          <Input
            id="lexical-embed-url"
            placeholder={meta.placeholder}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && parsed) {
                e.preventDefault()
                handleConfirm()
              }
            }}
          />
          <p className="text-[11px] text-muted-foreground">
            {hasInput && !parsed ? (
              <span className="text-destructive">
                Invalid {meta.label} URL. {meta.hint}
              </span>
            ) : (
              meta.hint
            )}
          </p>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!parsed}
            onClick={handleConfirm}
          >
            {mode === "edit" ? "Save Changes" : "Embed"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
