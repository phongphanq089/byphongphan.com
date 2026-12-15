import { Toolbar, ToolbarSeparator, TooltipProvider } from "../../ui"
import { BlockTypeControls } from "./block-type-controls"
import { CodeLanguageControls } from "./code-language-controls"
import { FontSizeControls } from "./font-size-controls"
import { HistoryControls } from "./history-controls"
import { InlineFormatControls } from "./inline-format-controls"
import { InsertMenu } from "./insert-menu"

export function BasicToolbarPlugin() {
  return (
    <TooltipProvider delay={300}>
      <Toolbar
        aria-label="Text formatting"
        className="flex-wrap rounded-none border-0 border-b border-border/70 bg-muted/30 px-3 py-2"
      >
        <HistoryControls />

        <ToolbarSeparator />

        <BlockTypeControls />

        <CodeLanguageControls />

        <FontSizeControls />

        <ToolbarSeparator />

        <InlineFormatControls />

        <ToolbarSeparator />

        <InsertMenu />
      </Toolbar>
    </TooltipProvider>
  )
}
