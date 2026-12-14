import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { $getRoot } from "lexical"
import { Code2, FileDown, Save, Trash2 } from "lucide-react"
import { useState } from "react"

import { Button } from "@/shared/ui"

import type { EditorChangeData } from "../type"
import { buildStandaloneHtml, downloadTextFile } from "../utils/export"
import { EditorOutputInspectorDialog } from "./editor-output-inspector-dialog"

interface EditorStatusBarProps {
  stats: EditorChangeData | null
  documentId?: string | number
  onSave?: (data: EditorChangeData | null) => void
}

export function EditorStatusBar({
  stats,
  documentId,
  onSave,
}: EditorStatusBarProps) {
  const [editor] = useLexicalComposerContext()
  const [inspectorOpen, setInspectorOpen] = useState(false)

  const text = stats?.text.trim() ?? ""
  const wordCount = text ? text.split(/\s+/).length : 0
  const charCount = stats?.text.length ?? 0
  const isEmpty = stats?.isEmpty ?? true

  const handleClear = () => {
    editor.update(() => {
      const root = $getRoot()
      root.clear()
      root.selectStart()
    })
  }

  const handleExportStandaloneHtml = () => {
    const html = buildStandaloneHtml(
      stats?.html ?? "",
      documentId ? `Document #${documentId}` : "Lexical Document"
    )
    const filename = documentId
      ? `post-${documentId}.html`
      : "document-standalone.html"
    downloadTextFile(filename, html, "text/html;charset=utf-8")
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-4 py-2 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span>{wordCount} words</span>
          <span>·</span>
          <span>{charCount} chars</span>
          {documentId !== undefined && (
            <>
              <span>·</span>
              <span>Doc #{documentId}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={isEmpty}
            className="gap-1 px-2 text-[11px] text-muted-foreground hover:text-destructive"
            onClick={handleClear}
            title="Clear all content"
          >
            <Trash2 className="size-3" />
            <span>Clear</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="gap-1 px-2 text-[11px] text-muted-foreground"
            onClick={() => setInspectorOpen(true)}
            title="Inspect HTML, Markdown & JSON State"
          >
            <Code2 className="size-3" />
            <span>Inspect</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={isEmpty}
            className="gap-1 px-2 text-[11px] text-muted-foreground"
            onClick={handleExportStandaloneHtml}
            title="Export Standalone HTML (Tailwind CSS CDN)"
          >
            <FileDown className="size-3" />
            <span className="hidden sm:inline">Export HTML</span>
          </Button>

          {onSave && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-6 gap-1 px-2 text-[11px]"
              onClick={() => onSave(stats)}
            >
              <Save className="size-3" />
              <span>Save</span>
            </Button>
          )}
        </div>
      </div>

      <EditorOutputInspectorDialog
        open={inspectorOpen}
        onOpenChange={setInspectorOpen}
        stats={stats}
      />
    </>
  )
}
