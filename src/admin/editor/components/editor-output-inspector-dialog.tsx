import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileJson,
  FileText,
} from "lucide-react"
import { useMemo, useState } from "react"

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui"

import type { EditorChangeData } from "../type"
import { buildStandaloneHtml, downloadTextFile } from "../utils/export"

type InspectorTab = "preview" | "html" | "markdown" | "json"

interface EditorOutputInspectorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  stats: EditorChangeData | null
}

export function EditorOutputInspectorDialog({
  open,
  onOpenChange,
  stats,
}: EditorOutputInspectorDialogProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("json")
  const [copied, setCopied] = useState(false)

  const formattedJson = useMemo(
    () => (stats ? JSON.stringify(stats.state, null, 2) : "{}"),
    [stats]
  )

  const activeContent = useMemo(() => {
    if (!stats) return ""
    switch (activeTab) {
      case "preview":
        return buildStandaloneHtml(stats.html)
      case "html":
        return stats.html
      case "markdown":
        return stats.markdown
      case "json":
        return formattedJson
    }
  }, [activeTab, formattedJson, stats])

  const handleCopy = async () => {
    if (!activeContent) return
    await navigator.clipboard.writeText(activeContent)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  const handleDownload = () => {
    const fileMap: Record<InspectorTab, { name: string; mime: string }> = {
      preview: { name: "document-standalone.html", mime: "text/html" },
      html: { name: "document.html", mime: "text/html" },
      markdown: { name: "document.md", mime: "text/markdown" },
      json: { name: "lexical-state.json", mime: "application/json" },
    }
    const target = fileMap[activeTab]
    downloadTextFile(target.name, activeContent, `${target.mime};charset=utf-8`)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85svh] flex-col gap-4 sm:max-w-3xl">
        <DialogHeader className="flex-row items-center justify-between gap-3 pr-8">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted/40">
              <FileCode2 className="size-4 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-base">Output Inspector</DialogTitle>
              <DialogDescription className="text-xs">
                Inspect and export real-time Lexical content in multiple formats
              </DialogDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={() => void handleCopy()}
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={handleDownload}
            >
              <Download className="size-3.5" />
              <span>Download</span>
            </Button>
          </div>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as InspectorTab)}
          className="flex min-h-0 flex-1 flex-col gap-3"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="preview" className="gap-1.5 text-xs">
              <Eye className="size-3.5" />
              <span>HTML Preview</span>
            </TabsTrigger>
            <TabsTrigger value="html" className="gap-1.5 text-xs">
              <Code2 className="size-3.5" />
              <span>HTML Source</span>
            </TabsTrigger>
            <TabsTrigger value="markdown" className="gap-1.5 text-xs">
              <FileText className="size-3.5" />
              <span>Markdown</span>
            </TabsTrigger>
            <TabsTrigger value="json" className="gap-1.5 text-xs">
              <FileJson className="size-3.5" />
              <span>JSON State</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent
            value="preview"
            className="min-h-[300px] overflow-auto rounded-lg border border-border/70 bg-background p-5"
          >
            {stats?.html ? (
              <div
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: stats.html }}
              />
            ) : (
              <p className="text-xs text-muted-foreground">Empty content</p>
            )}
          </TabsContent>

          <TabsContent
            value="html"
            className="min-h-[300px] overflow-auto rounded-lg border border-border/70 bg-muted/30 p-4"
          >
            <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground/90">
              {stats?.html || ""}
            </pre>
          </TabsContent>

          <TabsContent
            value="markdown"
            className="min-h-[300px] overflow-auto rounded-lg border border-border/70 bg-muted/30 p-4"
          >
            <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground/90">
              {stats?.markdown || ""}
            </pre>
          </TabsContent>

          <TabsContent
            value="json"
            className="min-h-[300px] overflow-auto rounded-lg border border-border/70 bg-muted/30 p-4"
          >
            <pre className="font-mono text-xs leading-relaxed text-foreground/90">
              {formattedJson}
            </pre>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
