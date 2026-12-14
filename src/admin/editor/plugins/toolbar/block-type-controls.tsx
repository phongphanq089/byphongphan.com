import { $createCodeNode, $isCodeNode } from "@lexical/code"
import {
  $isListNode,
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
  Code2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { ToolbarGroup, ToolbarSeparator } from "../../ui"
import { ToolbarTooltipButton } from "../../ui/toolbar-tooltip-button"

type BlockType =
  "paragraph" | "h1" | "h2" | "h3" | "quote" | "code" | "bullet" | "number"

const HEADING_OPTIONS: {
  tag: "h1" | "h2" | "h3"
  label: string
  icon: typeof Heading1
}[] = [
  { tag: "h1", label: "Heading 1", icon: Heading1 },
  { tag: "h2", label: "Heading 2", icon: Heading2 },
  { tag: "h3", label: "Heading 3", icon: Heading3 },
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
      setBlockType(listType === "number" ? "number" : "bullet")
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

  const toggleBlock = (
    target: BlockType,
    createNode: () => ReturnType<
      | typeof $createHeadingNode
      | typeof $createQuoteNode
      | typeof $createCodeNode
    >
  ) => {
    if (blockType === target) {
      setParagraph()
      return
    }
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, createNode)
      }
    })
  }

  const toggleList = (kind: "bullet" | "number") => {
    if (blockType === kind) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      return
    }
    editor.dispatchCommand(
      kind === "bullet"
        ? INSERT_UNORDERED_LIST_COMMAND
        : INSERT_ORDERED_LIST_COMMAND,
      undefined
    )
  }

  return (
    <>
      <ToolbarGroup>
        <ToolbarTooltipButton
          tooltip="Paragraph"
          active={blockType === "paragraph"}
          onClick={setParagraph}
        >
          <Pilcrow className="size-3.5" />
        </ToolbarTooltipButton>

        {HEADING_OPTIONS.map(({ tag, label, icon: Icon }) => (
          <ToolbarTooltipButton
            key={tag}
            tooltip={label}
            active={blockType === tag}
            onClick={() => toggleBlock(tag, () => $createHeadingNode(tag))}
          >
            <Icon className="size-3.5" />
          </ToolbarTooltipButton>
        ))}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <ToolbarTooltipButton
          tooltip="Bullet List"
          active={blockType === "bullet"}
          onClick={() => toggleList("bullet")}
        >
          <List className="size-3.5" />
        </ToolbarTooltipButton>
        <ToolbarTooltipButton
          tooltip="Numbered List"
          active={blockType === "number"}
          onClick={() => toggleList("number")}
        >
          <ListOrdered className="size-3.5" />
        </ToolbarTooltipButton>
        <ToolbarTooltipButton
          tooltip="Blockquote"
          active={blockType === "quote"}
          onClick={() => toggleBlock("quote", () => $createQuoteNode())}
        >
          <Quote className="size-3.5" />
        </ToolbarTooltipButton>
        <ToolbarTooltipButton
          tooltip="Code Block"
          active={blockType === "code"}
          onClick={() => toggleBlock("code", () => $createCodeNode())}
        >
          <Code2 className="size-3.5" />
        </ToolbarTooltipButton>
      </ToolbarGroup>
    </>
  )
}
