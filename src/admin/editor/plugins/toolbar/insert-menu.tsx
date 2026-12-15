import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { INSERT_HORIZONTAL_RULE_COMMAND } from "@lexical/react/LexicalHorizontalRuleNode"
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $getSelection,
  $insertNodes,
  $isRangeSelection,
} from "lexical"
import {
  AppWindow,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Columns2,
  Figma,
  Film,
  ImagePlus,
  Mic,
  Minus,
  Plus,
  Scissors,
  Share2,
  Sigma,
  StickyNote,
  Table,
  Video,
  Workflow,
} from "lucide-react"
import { Fragment, useState } from "react"

import { InsertEmbedDialog } from "../../components/insert-embed-dialog"
import { InsertImageDialog } from "../../components/insert-image-dialog"
import {
  InsertLayoutDialog,
  type LayoutPreset,
} from "../../components/insert-layout-dialog"
import { InsertShowcaseDialog } from "../../components/insert-showcase-dialog"
import { InsertVideoDialog } from "../../components/insert-video-dialog"
import {
  $createCollapsibleContainerNode,
  $createCollapsibleContentNode,
  $createCollapsibleTitleNode,
} from "../../nodes/collapsible-node"
import { $createEmbedNode, type EmbedPayload } from "../../nodes/embed-node"
import { $createImageNode, type ImagePayload } from "../../nodes/image-node"
import {
  $createLayoutContainerNode,
  $createLayoutItemNode,
} from "../../nodes/layout-node"
import {
  $createShowcaseNode,
  type ShowcasePayload,
} from "../../nodes/showcase-node"
import { $createVideoNode, type VideoPayload } from "../../nodes/video-node"
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ToolbarGroup,
} from "../../ui"
import type { EmbedProvider } from "../../utils/embed"

type InsertActionId =
  | "table"
  | "image"
  | "video"
  | "hr"
  | "page-break"
  | "toggle"
  | "columns"
  | "showcase"
  | "poll"
  | "equation"
  | "excalidraw"
  | "sticky"
  | "youtube"
  | "figma"
  | "tweet"
  | "speech"

interface InsertMenuItemConfig {
  id: InsertActionId
  label: string
  icon: typeof Table
  iconClassName?: string
  enabled?: boolean
}

const INSERT_MENU_GROUPS: InsertMenuItemConfig[][] = [
  [
    { id: "table", label: "Table", icon: Table },
    { id: "image", label: "Image", icon: ImagePlus, enabled: true },
    { id: "video", label: "Video", icon: Film, enabled: true },
    { id: "hr", label: "Horizontal Rule", icon: Minus, enabled: true },
    { id: "page-break", label: "Page Break", icon: Scissors },
  ],
  [
    {
      id: "toggle",
      label: "Toggle Details",
      icon: ChevronRight,
      enabled: true,
    },
    {
      id: "columns",
      label: "Columns Layout",
      icon: Columns2,
      iconClassName: "text-violet-400",
      enabled: true,
    },
    {
      id: "showcase",
      label: "Interactive Showcase",
      icon: AppWindow,
      enabled: true,
    },
    { id: "poll", label: "Poll", icon: BarChart3 },
    { id: "equation", label: "LaTeX Equation", icon: Sigma },
    { id: "excalidraw", label: "Excalidraw", icon: Workflow },
    {
      id: "sticky",
      label: "Sticky Note",
      icon: StickyNote,
      iconClassName: "text-amber-400",
    },
  ],
  [
    {
      id: "youtube",
      label: "YouTube Video",
      icon: Video,
      iconClassName: "text-red-400",
      enabled: true,
    },
    {
      id: "figma",
      label: "Figma Design",
      icon: Figma,
      iconClassName: "text-purple-400",
      enabled: true,
    },
    {
      id: "tweet",
      label: "X / Tweet",
      icon: Share2,
      iconClassName: "text-sky-400",
      enabled: true,
    },
    {
      id: "speech",
      label: "Speech to Text",
      icon: Mic,
      iconClassName: "text-rose-400",
    },
  ],
]

export function InsertMenu() {
  const [editor] = useLexicalComposerContext()
  const [imageDialogOpen, setImageDialogOpen] = useState(false)
  const [videoDialogOpen, setVideoDialogOpen] = useState(false)
  const [layoutDialogOpen, setLayoutDialogOpen] = useState(false)
  const [showcaseDialogOpen, setShowcaseDialogOpen] = useState(false)
  const [embedProvider, setEmbedProvider] = useState<EmbedProvider | null>(null)

  const insertImage = (payload: ImagePayload) => {
    editor.update(() => {
      const imageNode = $createImageNode(payload)
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        selection.insertNodes([imageNode])
      } else {
        $getRoot().append(imageNode)
      }
    })
  }

  const insertVideo = (payload: VideoPayload) => {
    editor.update(() => {
      const videoNode = $createVideoNode(payload)
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        selection.insertNodes([videoNode])
      } else {
        $getRoot().append(videoNode)
      }
    })
  }

  const insertToggleDetails = () => {
    editor.update(() => {
      const container = $createCollapsibleContainerNode()
      const title = $createCollapsibleTitleNode()
      const content = $createCollapsibleContentNode()

      title.append($createTextNode("Toggle title"))
      content.append($createParagraphNode())
      container.append(title, content)

      $insertNodes([container])
      title.selectEnd()
    })
  }

  const insertColumnsLayout = (preset: LayoutPreset) => {
    editor.update(() => {
      const container = $createLayoutContainerNode(preset.templateColumns)
      let firstParagraph: ReturnType<typeof $createParagraphNode> | null = null

      for (let i = 0; i < preset.columns; i++) {
        const item = $createLayoutItemNode()
        const paragraph = $createParagraphNode()
        if (i === 0) firstParagraph = paragraph
        item.append(paragraph)
        container.append(item)
      }

      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        selection.insertNodes([container])
      } else {
        $getRoot().append(container)
      }

      firstParagraph?.selectStart()
    })
  }

  const insertEmbed = (payload: EmbedPayload) => {
    editor.update(() => {
      const embedNode = $createEmbedNode(payload)
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        selection.insertNodes([embedNode])
      } else {
        $getRoot().append(embedNode)
      }
    })
  }

  const insertShowcase = (payload: ShowcasePayload) => {
    editor.update(() => {
      const showcaseNode = $createShowcaseNode(payload)
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        selection.insertNodes([showcaseNode])
      } else {
        $getRoot().append(showcaseNode)
      }
    })
  }

  const handleSelect = (id: InsertActionId) => {
    switch (id) {
      case "image":
        setImageDialogOpen(true)
        break
      case "video":
        setVideoDialogOpen(true)
        break
      case "hr":
        editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined)
        break
      case "toggle":
        insertToggleDetails()
        break
      case "columns":
        setLayoutDialogOpen(true)
        break
      case "showcase":
        setShowcaseDialogOpen(true)
        break
      case "youtube":
      case "figma":
      case "tweet":
        setEmbedProvider(id)
        break
      default:
        break
    }
  }

  return (
    <ToolbarGroup>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs"
            >
              <Plus className="size-3.5" />
              <span>Insert</span>
              <ChevronDown className="size-3 opacity-60" />
            </Button>
          }
        />

        <DropdownMenuContent align="start" className="w-52">
          {INSERT_MENU_GROUPS.map((group, groupIndex) => (
            <Fragment key={groupIndex}>
              {groupIndex > 0 && <DropdownMenuSeparator />}
              {group.map(
                ({ id, label, icon: Icon, iconClassName, enabled }) => (
                  <DropdownMenuItem
                    key={id}
                    disabled={!enabled}
                    onClick={() => handleSelect(id)}
                    className={enabled ? "gap-2" : "gap-2 opacity-50"}
                  >
                    <Icon
                      className={
                        iconClassName ? `size-4 ${iconClassName}` : "size-4"
                      }
                    />
                    <span>{label}</span>
                  </DropdownMenuItem>
                )
              )}
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <InsertImageDialog
        open={imageDialogOpen}
        onOpenChange={setImageDialogOpen}
        onInsert={insertImage}
      />

      <InsertVideoDialog
        open={videoDialogOpen}
        onOpenChange={setVideoDialogOpen}
        onInsert={insertVideo}
      />
      <InsertLayoutDialog
        open={layoutDialogOpen}
        onOpenChange={setLayoutDialogOpen}
        onInsert={insertColumnsLayout}
      />

      <InsertShowcaseDialog
        open={showcaseDialogOpen}
        onOpenChange={setShowcaseDialogOpen}
        onInsert={insertShowcase}
      />

      {embedProvider && (
        <InsertEmbedDialog
          open={true}
          onOpenChange={(open) => {
            if (!open) setEmbedProvider(null)
          }}
          provider={embedProvider}
          onInsert={insertEmbed}
        />
      )}
    </ToolbarGroup>
  )
}
