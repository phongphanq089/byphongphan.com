import { CodeHighlightNode, CodeNode } from "@lexical/code"
import { AutoLinkNode, LinkNode } from "@lexical/link"
import { ListItemNode, ListNode } from "@lexical/list"
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode"
import { HeadingNode, QuoteNode } from "@lexical/rich-text"
import type { Klass, LexicalNode } from "lexical"

import {
  CollapsibleContainerNode,
  CollapsibleContentNode,
  CollapsibleTitleNode,
} from "../nodes/collapsible-node"
import { EmbedNode } from "../nodes/embed-node"
import { ImageNode } from "../nodes/image-node"
import { LayoutContainerNode, LayoutItemNode } from "../nodes/layout-node"
import { ShowcaseNode } from "../nodes/showcase-node"
import { VideoNode } from "../nodes/video-node"
/**
 * Every custom/rich-text node used by plugins or markdown shortcuts
 * must be registered here in `initialConfig.nodes`.
 */
export const BASIC_EDITOR_NODES: ReadonlyArray<Klass<LexicalNode>> = [
  HeadingNode,
  QuoteNode,
  ListNode,
  ListItemNode,
  CodeNode,
  CodeHighlightNode,
  LinkNode,
  AutoLinkNode,
  HorizontalRuleNode,
  //  ===custom nodes=== //
  ImageNode,
  CollapsibleContainerNode,
  CollapsibleTitleNode,
  CollapsibleContentNode,
  LayoutContainerNode,
  LayoutItemNode,
  EmbedNode,
  VideoNode,
  ShowcaseNode,
]
