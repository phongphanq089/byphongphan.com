/* eslint-disable react-hooks/set-state-in-effect */
import {
  hotkeysCoreFeature,
  selectionFeature,
  syncDataLoaderFeature,
} from "@headless-tree/core"
import { useTree } from "@headless-tree/react"
import { FileCodeIcon, XIcon } from "@phosphor-icons/react"
import { File, Folder, FolderOpen } from "lucide-react"
import * as React from "react"

import { CopyButton } from "@/registry/animated/button/copy-button"
import { Button } from "@/registry/ui/button"
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockLanguage,
  CodeBlockWrapToggle,
} from "@/registry/ui/code-block"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/registry/ui/sheet"
import { cn } from "@/shared/lib/utils"
import { usePostHog } from "@/shared/providers/posthog-provider"
import { ScrollArea } from "@/shared/ui/core/scroll-area"
import { Tree, TreeItem, TreeItemLabel } from "@/shared/ui/core/tree"

import {
  loadStudioResolvedFiles,
  type StudioResolvedFile,
} from "../model/studio-mdx.adapter"
import type { StudioItem } from "../model/types"
import { useStudioStore } from "../store/studio-store"

interface StudioCodeDrawerProps {
  item: StudioItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface FileTreeItemData {
  id: string
  name: string
  isFolder: boolean
  children: string[]
}

function fileLanguage(name: string): string {
  return name.endsWith(".css")
    ? "css"
    : name.endsWith(".ts") && !name.endsWith(".d.ts")
      ? "ts"
      : "tsx"
}

function buildFileTreeData(files: StudioResolvedFile[]): {
  items: Record<string, FileTreeItemData>
  allFolderIds: string[]
} {
  const items: Record<string, FileTreeItemData> = {
    root: { id: "root", name: "root", isFolder: true, children: [] },
  }
  const allFolderIds = new Set<string>(["root"])

  for (const file of files) {
    const parts = file.path.replace(/^\/+/, "").split("/")
    let currentId = "root"
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const isFile = i === parts.length - 1
      const itemId = isFile ? file.path : parts.slice(0, i + 1).join("/")

      if (!items[itemId]) {
        items[itemId] = {
          id: itemId,
          name: part,
          isFolder: !isFile,
          children: [],
        }
        if (!items[currentId].children.includes(itemId)) {
          items[currentId].children.push(itemId)
        }
        if (!isFile) {
          allFolderIds.add(itemId)
        }
      }
      currentId = itemId
    }
  }

  for (const node of Object.values(items)) {
    node.children.sort((a, b) => {
      const itemA = items[a]
      const itemB = items[b]
      if (!itemA || !itemB) return 0
      if (itemA.isFolder !== itemB.isFolder) {
        return itemA.isFolder ? -1 : 1
      }
      return itemA.name.localeCompare(itemB.name)
    })
  }

  return { items, allFolderIds: Array.from(allFolderIds) }
}

function StudioFileTree({
  files,
  activePath,
  onSelectPath,
}: {
  files: StudioResolvedFile[]
  activePath: string | null
  onSelectPath: (path: string) => void
}) {
  const treeData = React.useMemo(() => buildFileTreeData(files), [files])

  const tree = useTree<FileTreeItemData>({
    rootItemId: "root",
    getItemName: (node) => treeData.items[node.getId()]?.name ?? node.getId(),
    isItemFolder: (node) => treeData.items[node.getId()]?.isFolder ?? false,
    dataLoader: {
      getItem: (id) => treeData.items[id],
      getChildren: (id) => treeData.items[id]?.children ?? [],
    },
    features: [syncDataLoaderFeature, selectionFeature, hotkeysCoreFeature],
    initialState: {
      expandedItems: treeData.allFolderIds,
      selectedItems: activePath ? [activePath] : [],
    },
    onPrimaryAction: (node) => {
      if (!node.isFolder()) {
        onSelectPath(node.getId())
      }
    },
  })

  React.useEffect(() => {
    if (activePath && treeData.items[activePath]) {
      tree.setSelectedItems([activePath])
    }
  }, [activePath, tree, treeData.items])

  return (
    <div className="w-full p-2">
      <Tree
        tree={tree}
        indent={14}
        toggleIconType="chevron"
        className="w-full gap-0.5"
      >
        {tree.getItems().map((node) => {
          const isFolder = node.isFolder()
          const name = node.getItemName()
          const isSelected = !isFolder && node.getId() === activePath

          return (
            <TreeItem
              key={node.getId()}
              item={node}
              className="w-full text-left"
              onClick={() => {
                if (!isFolder) {
                  onSelectPath(node.getId())
                }
              }}
            >
              <TreeItemLabel
                className={cn(
                  "cursor-pointer rounded-md text-xs transition-colors",
                  isSelected
                    ? "bg-accent font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {isFolder ? (
                  node.isExpanded() ? (
                    <FolderOpen className="size-3.5 shrink-0 text-muted-foreground" />
                  ) : (
                    <Folder className="size-3.5 shrink-0 text-muted-foreground" />
                  )
                ) : (
                  <File
                    className={cn(
                      "size-3.5 shrink-0",
                      isSelected ? "text-pp-primary" : "text-muted-foreground"
                    )}
                  />
                )}
                <span className="truncate">{name}</span>
              </TreeItemLabel>
            </TreeItem>
          )
        })}
      </Tree>
    </div>
  )
}

/**
 * Inset right-hand source code sheet using the two-column elevated card
 * layout (`bg-accent` outer shell + `bg-background` Explorer & Code cards)
 * matching `StudioPropsCustomizer`.
 */
export function StudioCodeDrawer({
  item,
  open,
  onOpenChange,
}: StudioCodeDrawerProps) {
  const posthog = usePostHog()
  const activeVariantId = useStudioStore((state) => state.activeVariantId)
  const setActiveVariantId = useStudioStore((state) => state.setActiveVariantId)

  const [resolvedFiles, setResolvedFiles] = React.useState<
    StudioResolvedFile[]
  >([])

  React.useEffect(() => {
    if (!open) return
    let cancelled = false
    void loadStudioResolvedFiles(item).then((files) => {
      if (!cancelled) {
        setResolvedFiles(files)
      }
    })
    return () => {
      cancelled = true
    }
  }, [item, open])

  const [activeFilePath, setActiveFilePath] = React.useState<string | null>(
    null
  )

  const currentFile =
    resolvedFiles.find((file) => file.path === activeFilePath) ??
    resolvedFiles[0] ??
    null

  // Reset the selected file whenever the staged item changes
  React.useEffect(() => {
    setActiveFilePath(null)
  }, [item.id])

  // Keep the selected file in sync with the stage's active variant
  React.useEffect(() => {
    if (!activeVariantId) return
    const variantFile = resolvedFiles.find(
      (file) => file.variantId === activeVariantId
    )
    if (variantFile) setActiveFilePath(variantFile.path)
  }, [activeVariantId, resolvedFiles])

  const handleSelectPath = (path: string) => {
    setActiveFilePath(path)
    const matched = resolvedFiles.find((file) => file.path === path)
    if (matched?.variantId) setActiveVariantId(matched.variantId)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        inset
        showCloseButton={false}
        className="w-[calc(100%-1.5rem)] max-w-[min(60rem,calc(100vw-2rem))] gap-0 overflow-hidden border border-border/80 bg-accent p-2 shadow-2xl sm:w-[min(60rem,calc(100vw-3rem))] data-[side=right]:sm:max-w-[min(60rem,calc(100vw-3rem))]"
      >
        <SheetTitle className="sr-only">
          Source code for {item.title}
        </SheetTitle>

        <div className="flex h-full min-h-0 flex-1 gap-2 overflow-hidden">
          {/* Column 1: Elevated File Explorer Card (Desktop >= md) */}
          <aside
            aria-label="File explorer"
            className="hidden w-56 shrink-0 flex-col overflow-hidden rounded-xl border border-border/40 bg-background md:flex lg:w-64"
          >
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-border/40 px-3.5">
              <span className="text-xs font-semibold tracking-tight text-foreground">
                Explorer
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {resolvedFiles.length}{" "}
                {resolvedFiles.length === 1 ? "file" : "files"}
              </span>
            </div>

            <ScrollArea className="min-h-0 flex-1">
              <StudioFileTree
                key={`${item.id}:${resolvedFiles.map((f) => f.path).join("|")}`}
                files={resolvedFiles}
                activePath={currentFile?.path ?? null}
                onSelectPath={handleSelectPath}
              />
            </ScrollArea>
          </aside>

          {/* Column 2: Elevated Code Viewport Card */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border/40 bg-background">
            {currentFile ? (
              <CodeBlock
                key={currentFile.path}
                code={currentFile.code}
                language={fileLanguage(currentFile.name)}
                showLineNumbers
                className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-none border-none bg-transparent shadow-none"
              >
                {/* Top Header Bar */}
                <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/40 px-3 sm:px-4">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileCodeIcon
                      size={15}
                      className="shrink-0 text-pp-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono text-xs text-foreground/90">
                      {currentFile.path}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <CodeBlockLanguage className="hidden border-border/50 bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase sm:inline-flex" />
                    <CodeBlockWrapToggle className="h-7 rounded-md px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground" />
                    <CopyButton
                      text={currentFile.code}
                      size="icon"
                      variant="ghost"
                      aria-label="Copy code"
                      title="Copy code"
                      className="size-7 shrink-0 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                      onCopySuccess={() => {
                        posthog?.capture("code_copy", {
                          item_slug: item.slug,
                          file_name: currentFile.name,
                          source: "studio_code_drawer",
                        })
                      }}
                    />
                    <SheetClose
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Close source code"
                          title="Close (Esc)"
                          className="ml-1 size-7 shrink-0 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                        />
                      }
                    >
                      <XIcon size={15} aria-hidden="true" />
                    </SheetClose>
                  </div>
                </div>

                {/* Mobile file tabs (< md) */}
                {resolvedFiles.length > 1 ? (
                  <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border/40 bg-muted/20 px-3 py-1.5 md:hidden">
                    {resolvedFiles.map((file) => {
                      const isActive = file.path === currentFile.path
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => handleSelectPath(file.path)}
                          className={cn(
                            "flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs transition-colors",
                            isActive
                              ? "bg-accent font-medium text-foreground ring-1 ring-border/60"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          )}
                        >
                          <FileCodeIcon size={13} aria-hidden="true" />
                          <span>{file.name}</span>
                        </button>
                      )
                    })}
                  </div>
                ) : null}

                <ScrollArea className="min-h-0 flex-1" orientation="both">
                  <CodeBlockContent />
                </ScrollArea>
              </CodeBlock>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-xs text-muted-foreground">
                  No source files matched for this entry.
                </p>
                <SheetClose
                  render={
                    <Button variant="outline" size="sm">
                      Close
                    </Button>
                  }
                />
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
