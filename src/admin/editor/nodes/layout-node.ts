/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  type DOMConversionMap,
  type DOMExportOutput,
  type EditorConfig,
  ElementNode,
  type LexicalNode,
  type NodeKey,
  type SerializedElementNode,
  type Spread,
} from "lexical"

export type SerializedLayoutContainerNode = Spread<
  {
    templateColumns: string
  },
  SerializedElementNode
>

export class LayoutContainerNode extends ElementNode {
  __templateColumns: string

  constructor(templateColumns = "1fr 1fr", key?: NodeKey) {
    super(key)
    this.__templateColumns = templateColumns
  }

  static getType(): string {
    return "layout-container"
  }

  static clone(node: LayoutContainerNode): LayoutContainerNode {
    return new LayoutContainerNode(node.__templateColumns, node.__key)
  }

  static importJSON(
    serializedNode: SerializedLayoutContainerNode
  ): LayoutContainerNode {
    return $createLayoutContainerNode(serializedNode.templateColumns)
  }

  static importDOM(): DOMConversionMap | null {
    return null
  }

  exportJSON(): SerializedLayoutContainerNode {
    return {
      ...super.exportJSON(),
      type: "layout-container",
      version: 1,
      templateColumns: this.__templateColumns,
    }
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement("div")
    element.className = "lexical-export-layout"
    element.style.gridTemplateColumns = this.__templateColumns
    return { element }
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const dom = document.createElement("div")
    dom.className = "lexical-layout-container my-4 grid gap-3"
    dom.style.gridTemplateColumns = this.__templateColumns
    return dom
  }

  updateDOM(prevNode: LayoutContainerNode, dom: HTMLElement): boolean {
    if (prevNode.__templateColumns !== this.__templateColumns) {
      dom.style.gridTemplateColumns = this.__templateColumns
    }
    return false
  }

  getTemplateColumns(): string {
    return this.getLatest().__templateColumns
  }

  setTemplateColumns(templateColumns: string): void {
    const writable = this.getWritable()
    writable.__templateColumns = templateColumns
  }

  canBeEmpty(): boolean {
    return false
  }
}

export class LayoutItemNode extends ElementNode {
  static getType(): string {
    return "layout-item"
  }

  static clone(node: LayoutItemNode): LayoutItemNode {
    return new LayoutItemNode(node.__key)
  }

  static importJSON(): LayoutItemNode {
    return $createLayoutItemNode()
  }

  exportJSON(): SerializedElementNode {
    return {
      ...super.exportJSON(),
      type: "layout-item",
      version: 1,
    }
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement("div")
    element.className = "lexical-export-layout-item"
    return { element }
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const dom = document.createElement("div")
    dom.className =
      "lexical-layout-item min-w-0 rounded-lg border border-dashed border-border/70 bg-muted/15 p-3"
    return dom
  }

  updateDOM(): boolean {
    return false
  }
}

export function $createLayoutContainerNode(
  templateColumns = "1fr 1fr"
): LayoutContainerNode {
  return new LayoutContainerNode(templateColumns)
}

export function $isLayoutContainerNode(
  node: LexicalNode | null | undefined
): node is LayoutContainerNode {
  return node instanceof LayoutContainerNode
}

export function $createLayoutItemNode(): LayoutItemNode {
  return new LayoutItemNode()
}

export function $isLayoutItemNode(
  node: LexicalNode | null | undefined
): node is LayoutItemNode {
  return node instanceof LayoutItemNode
}
