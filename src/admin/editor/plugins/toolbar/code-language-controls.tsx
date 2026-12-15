import { $isCodeNode } from "@lexical/code"
import { getCodeLanguageOptions } from "@lexical/code-shiki"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { $getNodeByKey, $getSelection, $isRangeSelection } from "lexical"
import { Check, ChevronDown, Search } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ToolbarGroup,
} from "../../ui"
import { cn } from "../../utils/cn"

export function CodeLanguageControls() {
  const [editor] = useLexicalComposerContext()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [selectedCodeKey, setSelectedCodeKey] = useState<string | null>(null)
  const [codeLanguage, setCodeLanguage] = useState<string>("")

  const languageOptions = useMemo(() => getCodeLanguageOptions(), [])

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return languageOptions
    return languageOptions.filter(
      ([value, label]) =>
        label.toLowerCase().includes(q) || value.toLowerCase().includes(q)
    )
  }, [languageOptions, search])

  const syncCodeLanguage = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) {
      setSelectedCodeKey(null)
      return
    }

    const anchorNode = selection.anchor.getNode()
    const element =
      anchorNode.getKey() === "root"
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    if ($isCodeNode(element)) {
      setSelectedCodeKey(element.getKey())
      setCodeLanguage(element.getLanguage() ?? "")
    } else {
      setSelectedCodeKey(null)
    }
  }, [])

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncCodeLanguage()
      })
    })
  }, [editor, syncCodeLanguage])

  if (!selectedCodeKey) return null

  const currentLabel =
    languageOptions.find(([value]) => value === codeLanguage)?.[1] ??
    (codeLanguage || "(No language)")

  const handleSelectLanguage = (lang: string) => {
    editor.update(() => {
      const node = $getNodeByKey(selectedCodeKey)
      if ($isCodeNode(node)) {
        node.setLanguage(lang || undefined)
      }
    })
    setOpen(false)
    setSearch("")
  }

  return (
    <ToolbarGroup>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen)
          if (!nextOpen) setSearch("")
        }}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 gap-1 px-2 text-xs font-medium"
            >
              <span>{currentLabel}</span>
              <ChevronDown className="size-3 opacity-60" />
            </Button>
          }
        />

        <PopoverContent align="start" className="w-56 p-1.5">
          <div className="mb-1.5">
            <Input
              autoFocus
              size="sm"
              startContent={
                <Search className="size-3.5 text-muted-foreground" />
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filteredOptions.length > 0) {
                  e.preventDefault()
                  handleSelectLanguage(filteredOptions[0][0])
                }
              }}
              placeholder="Search language..."
              className="h-7 text-xs"
            />
          </div>

          <div className="max-h-60 overflow-y-auto">
            {!search.trim() && (
              <button
                type="button"
                onClick={() => handleSelectLanguage("")}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent",
                  codeLanguage === "" &&
                    "bg-primary/10 font-medium text-primary"
                )}
              >
                <span>(No language)</span>
                {codeLanguage === "" && <Check className="size-3.5" />}
              </button>
            )}

            {filteredOptions.length === 0 ? (
              <p className="py-3 text-center text-xs text-muted-foreground">
                No language found
              </p>
            ) : (
              filteredOptions.map(([value, label]) => {
                const isSelected = codeLanguage === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleSelectLanguage(value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent",
                      isSelected && "bg-primary/10 font-medium text-primary"
                    )}
                  >
                    <span className="truncate">{label}</span>
                    {isSelected && <Check className="size-3.5 shrink-0" />}
                  </button>
                )
              })
            )}
          </div>
        </PopoverContent>
      </Popover>
    </ToolbarGroup>
  )
}
