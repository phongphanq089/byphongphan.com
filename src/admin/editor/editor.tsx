import "./styles/lexical-editor.css"

import {
  type InitialConfigType,
  LexicalComposer,
} from "@lexical/react/LexicalComposer"
import { ContentEditable } from "@lexical/react/LexicalContentEditable"
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary"
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin"
import { useMemo, useState } from "react"

import { EditorStatusBar } from "./components/editor-status-bar"
import { EditorAdapterProvider } from "./context/editor-adapter-context"
import { BASIC_EDITOR_NODES } from "./core/nodes"
import { lexicalTheme } from "./core/theme"
import { BasicToolbarPlugin } from "./plugins/basic-toolbar-plugin"
import { BlockBreakoutPlugin } from "./plugins/block-breakout-plugin"
import { CodeCollapsePlugin } from "./plugins/code-collapse-plugin"
import { DraggableBlockPlugin } from "./plugins/draggable-block-plugin"
import { EditorPlugins } from "./plugins/editor-plugins"
import type { EditorChangeData, EditorProps } from "./type"
import { cn } from "./utils/cn"
import { resolveInitialLexicalState } from "./utils/serialize"

export function Editor({
  variant = "default",
  value,
  defaultValue,
  onChange,
  onReady,
  placeholder = "Start writing... (supports Markdown shortcuts like # Heading, **bold**, - list)",
  readOnly = false,
  autoFocus = false,
  features,
  onUploadImage,
  renderMediaPicker,
  documentId,
  onSave,
  className,
  contentClassName,
  minHeight = 320,
  namespace = "byphongphan-editor",
  header,
}: EditorProps) {
  const [stats, setStats] = useState<EditorChangeData | null>(null)
  const [floatingAnchorElem, setFloatingAnchorElem] =
    useState<HTMLDivElement | null>(null)

  const showToolbar =
    features?.toolbar ?? (variant === "default" || variant === "basic")
  const showStatusBar = features?.statusBar ?? variant === "default"
  const enableHistory = features?.history ?? true
  const enableMarkdown = features?.markdown ?? true
  const enableAutoFocus = features?.autoFocus ?? autoFocus
  const enableDraggableBlock = !readOnly && (features?.draggableBlock ?? true)

  // Lexical reads `initialConfig` once per mount (use `key` on <Editor /> if you need to reset it).
  const initialConfig = useMemo<InitialConfigType>(
    () => ({
      namespace,
      theme: lexicalTheme,
      nodes: [...BASIC_EDITOR_NODES],
      editable: !readOnly,
      editorState: resolveInitialLexicalState(value ?? defaultValue),
      onError(error: Error) {
        console.error("[LexicalEditor]", error)
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [namespace]
  )

  const minHeightStyle =
    typeof minHeight === "number" ? `${minHeight}px` : minHeight

  return (
    <EditorAdapterProvider
      onUploadImage={onUploadImage}
      renderMediaPicker={renderMediaPicker}
    >
      <LexicalComposer initialConfig={initialConfig}>
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col overflow-x-clip",
            variant === "frameless"
              ? "bg-transparent"
              : "rounded-xl border border-border/70 bg-background/60",
            className
          )}
        >
          {/* 1. Top Toolbar */}
          {showToolbar && !readOnly && <BasicToolbarPlugin />}

          {/* 2. Scrollable Canvas & Block Overlays */}
          <div className="relative min-h-0 flex-1 overflow-y-auto">
            {header}

            <div className="relative" ref={setFloatingAnchorElem}>
              <RichTextPlugin
                contentEditable={
                  <ContentEditable
                    aria-placeholder={placeholder}
                    placeholder={
                      <div
                        className={cn(
                          "pointer-events-none absolute top-4 right-4 text-sm text-muted-foreground/60 select-none sm:top-5",
                          enableDraggableBlock
                            ? "left-12 sm:left-14"
                            : "left-4 sm:left-6"
                        )}
                      >
                        {placeholder}
                      </div>
                    }
                    style={{ minHeight: minHeightStyle }}
                    className={cn(
                      "lexical-content-editable py-4 pr-4 text-sm text-foreground sm:py-5 sm:pr-6",
                      enableDraggableBlock ? "pl-12 sm:pl-14" : "pl-4 sm:pl-6",
                      contentClassName
                    )}
                  />
                }
                ErrorBoundary={LexicalErrorBoundary}
              />
              <BlockBreakoutPlugin />
              <CodeCollapsePlugin />
              {enableDraggableBlock && (
                <DraggableBlockPlugin anchorElem={floatingAnchorElem} />
              )}
            </div>
          </div>

          {/* 3. Bottom Status Bar */}
          {showStatusBar && (
            <EditorStatusBar
              stats={stats}
              documentId={documentId}
              onSave={onSave}
            />
          )}

          {/* 4. Headless Behavior Plugins */}
          <EditorPlugins
            readOnly={readOnly}
            enableHistory={enableHistory}
            enableMarkdown={enableMarkdown}
            enableAutoFocus={enableAutoFocus}
            onChange={onChange}
            onReady={onReady}
            onStatsChange={setStats}
          />
        </div>
      </LexicalComposer>
    </EditorAdapterProvider>
  )
}
