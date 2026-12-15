import { $createCodeNode, $isCodeNode } from "@lexical/code"
import {
  $isListNode,
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListNode,
  REMOVE_LIST_COMMAND,
} from "@lexical/list"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
} from "@lexical/rich-text"
import { $setBlocksType } from "@lexical/selection"
import { $getNearestNodeOfType } from "@lexical/utils"
import { $createParagraphNode, $getSelection, $isRangeSelection } from "lexical"
import {
  ChevronDown,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListChecks,
  ListOrdered,
  Pilcrow,
  Quote,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ToolbarGroup,
} from "../../ui"
import { cn } from "../../utils/cn"

type BlockType =
  | "paragraph"
  | "h1"
  | "h2"
  | "h3"
  | "bullet"
  | "number"
  | "check"
  | "quote"
  | "code"

const BLOCK_TYPE_OPTIONS: {
  type: BlockType
  label: string
  icon: typeof Pilcrow
}[] = [
  { type: "paragraph", label: "Normal", icon: Pilcrow },
  { type: "h1", label: "Heading 1", icon: Heading1 },
  { type: "h2", label: "Heading 2", icon: Heading2 },
  { type: "h3", label: "Heading 3", icon: Heading3 },
  { type: "bullet", label: "Bullet List", icon: List },
  { type: "number", label: "Numbered List", icon: ListOrdered },
  { type: "check", label: "Check List", icon: ListChecks },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "code", label: "Code Block", icon: Code2 },
]

export function BlockTypeControls() {
  const [editor] = useLexicalComposerContext()
  const [blockType, setBlockType] = useState<BlockType>("paragraph")

  const syncBlockType = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return

    const anchorNode = selection.anchor.getNode()
    const element =
      anchorNode.getKey() === "root"
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    if ($isListNode(element)) {
      const parentList = $getNearestNodeOfType<ListNode>(anchorNode, ListNode)
      const listType = parentList
        ? parentList.getListType()
        : element.getListType()
      if (listType === "check") {
        setBlockType("check")
      } else {
        setBlockType(listType === "number" ? "number" : "bullet")
      }
      return
    }

    if ($isHeadingNode(element)) {
      const tag = element.getTag()
      if (tag === "h1" || tag === "h2" || tag === "h3") {
        setBlockType(tag)
        return
      }
    }

    if ($isCodeNode(element)) {
      setBlockType("code")
      return
    }

    if (element.getType() === "quote") {
      setBlockType("quote")
      return
    }

    setBlockType("paragraph")
  }, [])

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncBlockType()
      })
    })
  }, [editor, syncBlockType])

  const setParagraph = () => {
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createParagraphNode())
      }
    })
  }

  const handleSelectBlock = (target: BlockType) => {
    if (target === "bullet" || target === "number" || target === "check") {
      if (blockType === target) {
        editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
        return
      }
      const command =
        target === "check"
          ? INSERT_CHECK_LIST_COMMAND
          : target === "number"
            ? INSERT_ORDERED_LIST_COMMAND
            : INSERT_UNORDERED_LIST_COMMAND
      editor.dispatchCommand(command, undefined)
      return
    }

    if (target === "paragraph" || blockType === target) {
      setParagraph()
      return
    }

    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return

      switch (target) {
        case "h1":
        case "h2":
        case "h3":
          $setBlocksType(selection, () => $createHeadingNode(target))
          break
        case "quote":
          $setBlocksType(selection, () => $createQuoteNode())
          break
        case "code":
          $setBlocksType(selection, () => $createCodeNode())
          break
      }
    })
  }

  const currentOption =
    BLOCK_TYPE_OPTIONS.find((item) => item.type === blockType) ??
    BLOCK_TYPE_OPTIONS[0]
  const CurrentIcon = currentOption.icon

  return (
    <ToolbarGroup>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2 text-xs font-medium"
            >
              <CurrentIcon className="size-3.5" />
              <span>{currentOption.label}</span>
              <ChevronDown className="size-3 opacity-60" />
            </Button>
          }
        />

        <DropdownMenuContent align="start" className="w-44">
          {BLOCK_TYPE_OPTIONS.map(({ type, label, icon: Icon }) => {
            const isActive = blockType === type
            return (
              <DropdownMenuItem
                key={type}
                onClick={() => handleSelectBlock(type)}
                className={cn(
                  "gap-2 text-xs",
                  isActive && "bg-primary/10 font-medium text-primary"
                )}
              >
                <Icon className="size-3.5" />
                <span>{label}</span>
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </ToolbarGroup>
  )
}
