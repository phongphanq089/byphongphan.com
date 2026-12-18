import { TRANSFORMERS } from "@lexical/markdown"
import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin"
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin"
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin"
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin"
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin"
import { ListPlugin } from "@lexical/react/LexicalListPlugin"
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin"

import type { EditorChangeData } from "../type"
import { CodeHighlightPlugin } from "./code-highlight-plugin"
import { EditorBridgePlugin } from "./editor-bridge-plugin"
import { MarkdownPastePlugin } from "./mark-down-paste-plugin"

interface EditorPluginsProps {
  readOnly: boolean
  enableHistory: boolean
  enableMarkdown: boolean
  enableAutoFocus: boolean
  onChange?: (data: EditorChangeData) => void
  onReady?: (data: EditorChangeData) => void
  onStatsChange: (data: EditorChangeData) => void
}

/**
 * Registers all headless Lexical behavior plugins and state bridge.
 */
export function EditorPlugins({
  readOnly,
  enableHistory,
  enableMarkdown,
  enableAutoFocus,
  onChange,
  onReady,
  onStatsChange,
}: EditorPluginsProps) {
  return (
    <>
      {enableHistory && <HistoryPlugin />}
      <ListPlugin />
      <CheckListPlugin />
      <LinkPlugin />
      <CodeHighlightPlugin />
      <HorizontalRulePlugin />
      {enableMarkdown && (
        <>
          <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
          <MarkdownPastePlugin />
        </>
      )}
      {enableAutoFocus && <AutoFocusPlugin />}

      <EditorBridgePlugin
        readOnly={readOnly}
        onChange={onChange}
        onReady={onReady}
        onStatsChange={onStatsChange}
      />
    </>
  )
}
