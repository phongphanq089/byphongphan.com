import { Moon, Sun, X } from "lucide-react"

import { EDITORIAL_THEMES } from "@/shared/config/editorial-themes"
import { useTheme } from "@/shared/providers/theme-provider"
import { Button } from "@/shared/ui/core/button"
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/shared/ui/core/drawer"

export type EditorialThemeDrawerProps = {
  open: boolean
  onClose: () => void
}

export function EditorialThemeDrawer({
  open,
  onClose,
}: EditorialThemeDrawerProps) {
  const { editorialPalette, setEditorialPalette } = useTheme()

  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
      position="bottom"
      modal={false}
    >
      <DrawerPopup id="editorial-theme-drawer" hasBackdrop={false} showBar>
        <DrawerHeader className="flex-row items-center justify-between gap-3 border-b border-border/60 px-5 pt-4 pb-3 sm:px-8">
          <div>
            <DrawerTitle className="text-sm font-semibold">
              Appearance
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              Customize editorial theme palette
            </DrawerDescription>
          </div>

          <DrawerClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Close appearance drawer"
              />
            }
          >
            <X className="size-4" />
          </DrawerClose>
        </DrawerHeader>

        <DrawerPanel scrollable={false} className="p-5 pt-4 sm:px-8">
          <div className="flex gap-3.5 overflow-x-auto px-1 py-1.5">
            {EDITORIAL_THEMES.map((t) => {
              const selected = t.id === editorialPalette
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`Select ${t.name} theme`}
                  aria-pressed={selected}
                  onClick={() => setEditorialPalette(t.id)}
                  className="flex w-[156px] shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-3 text-left transition-transform hover:-translate-y-0.5 sm:w-[168px]"
                  style={{
                    backgroundColor: t.bg,
                    borderColor: t.border,
                    outline: selected ? `1.5px solid ${t.fg}` : undefined,
                    outlineOffset: selected ? "3px" : undefined,
                  }}
                >
                  <div>
                    <p
                      className="text-[10.5px] leading-[1.32] tracking-[-0.01em]"
                      style={{ color: t.muted }}
                    >
                      <span
                        className="font-editorial float-left mt-0.5 mr-1.5 text-[40px] leading-[0.76] font-black tracking-tight"
                        style={{ color: t.fg }}
                        aria-hidden="true"
                      >
                        P
                      </span>
                      <span className="font-medium" style={{ color: t.fg }}>
                        hong
                      </span>{" "}
                      is a frontend engineer based in Vietnam, crafting{" "}
                      <span className="font-medium" style={{ color: t.fg }}>
                        design systems
                      </span>{" "}
                      and{" "}
                      <span className="font-medium" style={{ color: t.fg }}>
                        web products
                      </span>
                      .
                    </p>
                    <p
                      className="mt-1.5 line-clamp-3 indent-3.5 text-[10.5px] leading-[1.32] tracking-[-0.01em]"
                      style={{ color: t.muted }}
                    >
                      Building open-source UI primitives, blocks, and
                      interactive tools for the modern web.
                    </p>
                  </div>
                  <div
                    className="mt-2.5 flex items-center justify-between border-t pt-1.5 text-[10px]"
                    style={{ borderColor: t.border, color: t.fg }}
                  >
                    <span className="font-medium capitalize">{t.name}</span>
                    {t.isNight ? (
                      <Moon className="size-3 opacity-80" />
                    ) : (
                      <Sun className="size-3 opacity-80" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  )
}
