import { Toolbar, ToolbarSeparator, TooltipProvider } from "../../ui"
import { AlignmentControls } from "./alignment-controls"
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
        className="sticky top-0 z-20 flex-wrap rounded-none rounded-t-xl border-0 border-b border-border/70 bg-background/95 px-3 py-2 backdrop-blur-md"
      >
        <HistoryControls />

        <ToolbarSeparator />

        <BlockTypeControls />

        <CodeLanguageControls />

        <FontSizeControls />

        <ToolbarSeparator />

        <InlineFormatControls />

        <ToolbarSeparator />

        <AlignmentControls />

        <ToolbarSeparator />

        <InsertMenu />
      </Toolbar>
    </TooltipProvider>
  )
}
