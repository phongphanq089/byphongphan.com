import {
  type EditorConfig,
  ElementNode,
  type LexicalNode,
  type SerializedElementNode,
} from "lexical"

export class CollapsibleContainerNode extends ElementNode {
  static getType(): string {
    return "collapsible-container"
  }

  static clone(node: CollapsibleContainerNode): CollapsibleContainerNode {
    return new CollapsibleContainerNode(node.__key)
  }

  static importJSON(): CollapsibleContainerNode {
    return new CollapsibleContainerNode()
  }

  exportJSON(): SerializedElementNode {
    return { ...super.exportJSON(), type: "collapsible-container", version: 1 }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  createDOM(_config: EditorConfig): HTMLElement {
    const details = document.createElement("details")
    details.open = true
    details.className =
      "my-3 rounded-lg border border-border/70 bg-muted/20 px-4 py-2.5"
    return details
  }

  updateDOM(): boolean {
    return false
  }
}

export class CollapsibleTitleNode extends ElementNode {
  static getType(): string {
    return "collapsible-title"
  }

  static clone(node: CollapsibleTitleNode): CollapsibleTitleNode {
    return new CollapsibleTitleNode(node.__key)
  }

  static importJSON(): CollapsibleTitleNode {
    return new CollapsibleTitleNode()
  }

  exportJSON(): SerializedElementNode {
    return { ...super.exportJSON(), type: "collapsible-title", version: 1 }
  }

  createDOM(): HTMLElement {
    const summary = document.createElement("summary")
    summary.className = "cursor-pointer font-medium text-foreground select-none"
    return summary
  }

  updateDOM(): boolean {
    return false
  }
}

export class CollapsibleContentNode extends ElementNode {
  static getType(): string {
    return "collapsible-content"
  }

  static clone(node: CollapsibleContentNode): CollapsibleContentNode {
    return new CollapsibleContentNode(node.__key)
  }

  static importJSON(): CollapsibleContentNode {
    return new CollapsibleContentNode()
  }

  exportJSON(): SerializedElementNode {
    return { ...super.exportJSON(), type: "collapsible-content", version: 1 }
  }

  createDOM(): HTMLElement {
    const div = document.createElement("div")
    div.className = "mt-2 border-t border-border/50 pt-2 text-sm"
    return div
  }

  updateDOM(): boolean {
    return false
  }
}

export function $createCollapsibleContainerNode(): CollapsibleContainerNode {
  return new CollapsibleContainerNode()
}

export function $createCollapsibleTitleNode(): CollapsibleTitleNode {
  return new CollapsibleTitleNode()
}

export function $createCollapsibleContentNode(): CollapsibleContentNode {
  return new CollapsibleContentNode()
}

export function $isCollapsibleContainerNode(
  node: LexicalNode | null | undefined
): node is CollapsibleContainerNode {
  return node instanceof CollapsibleContainerNode
}
