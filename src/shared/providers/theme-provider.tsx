/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useContext, useEffect, useState } from "react"

import {
  DEFAULT_EDITORIAL_PALETTE,
  EDITORIAL_PALETTE_STORAGE_KEY,
  type EditorialPaletteId,
  type EditorialTheme,
  getEditorialTheme,
  isEditorialPaletteId,
} from "@/shared/config/editorial-themes"

export type Theme = "dark" | "light" | "system"
export type ResolvedTheme = "dark" | "light"

export type SetThemeOptions = {
  /** Element that triggered the theme change (kept for caller compatibility). */
  trigger?: Element | null
  /** Direction of the transition (kept for caller compatibility). */
  from?: string
}

export type SetEditorialPaletteOptions = {
  instant?: boolean
}

export type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

export type ThemeProviderState = {
  theme: Theme
  resolvedTheme: ResolvedTheme
  isDark: boolean
  setTheme: (theme: Theme, options?: SetThemeOptions) => void
  editorialPalette: EditorialPaletteId
  activeEditorialTheme: EditorialTheme
  setEditorialPalette: (
    palette: EditorialPaletteId,
    options?: SetEditorialPaletteOptions
  ) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  resolvedTheme: "dark",
  isDark: true,
  setTheme: () => null,
  editorialPalette: DEFAULT_EDITORIAL_PALETTE,
  activeEditorialTheme: getEditorialTheme(DEFAULT_EDITORIAL_PALETTE),
  setEditorialPalette: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

function applyThemeToDOM(t: Theme) {
  if (typeof window === "undefined") return
  const root = window.document.documentElement

  const resolved =
    t === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : t

  const isDark = root.classList.contains("dark")
  const isLight = root.classList.contains("light")

  // Bail out early if DOM already has the desired theme class to avoid layout reflows
  if (resolved === "dark" && isDark && !isLight) return
  if (resolved === "light" && isLight && !isDark) return

  if (resolved === "dark") {
    root.classList.add("dark")
    root.classList.remove("light")
  } else {
    root.classList.add("light")
    root.classList.remove("dark")
  }
}

function disableTransitionsTemporarily() {
  if (typeof document === "undefined") return () => {}
  const css = document.createElement("style")
  css.appendChild(
    document.createTextNode(
      `*, *::before, *::after {
        -webkit-transition: none !important;
        -moz-transition: none !important;
        -o-transition: none !important;
        -ms-transition: none !important;
        transition: none !important;
      }`
    )
  )
  document.head.appendChild(css)

  return () => {
    // Re-enable transitions on next animation frame without forcing synchronous layout reflow
    requestAnimationFrame(() => {
      if (document.head.contains(css)) {
        document.head.removeChild(css)
      }
    })
  }
}

const getSystemTheme = (): ResolvedTheme => {
  if (typeof window !== "undefined") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
  }
  return "dark"
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem(storageKey) as Theme) || defaultTheme
    }
    return defaultTheme
  })

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => {
    if (theme === "system") {
      return getSystemTheme()
    }
    return theme
  })

  const [editorialPalette, setEditorialPaletteState] =
    useState<EditorialPaletteId>(() => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(EDITORIAL_PALETTE_STORAGE_KEY)
        if (isEditorialPaletteId(stored)) {
          return stored
        }
        return getSystemTheme()
      }
      return DEFAULT_EDITORIAL_PALETTE
    })

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-editorial-palette",
      editorialPalette
    )
  }, [editorialPalette])

  useEffect(() => {
    applyThemeToDOM(theme)

    if (theme === "system") {
      setResolvedTheme(getSystemTheme())
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      const handleChange = () => {
        applyThemeToDOM("system")
        setResolvedTheme(mediaQuery.matches ? "dark" : "light")
      }
      mediaQuery.addEventListener("change", handleChange)
      return () => mediaQuery.removeEventListener("change", handleChange)
    } else {
      setResolvedTheme(theme)
    }
  }, [theme])

  const switchTheme = (newTheme: Theme) => {
    const resolved: ResolvedTheme =
      newTheme === "system" ? getSystemTheme() : newTheme
    const currentEditorial = getEditorialTheme(editorialPalette)
    const shouldSyncPalette =
      (resolved === "dark" && !currentEditorial.isNight) ||
      (resolved === "light" && currentEditorial.isNight)
    const nextPalette: EditorialPaletteId = shouldSyncPalette
      ? resolved
      : editorialPalette

    if (typeof window !== "undefined") {
      localStorage.setItem(storageKey, newTheme)
      if (shouldSyncPalette) {
        localStorage.setItem(EDITORIAL_PALETTE_STORAGE_KEY, nextPalette)
      }
    }

    const restoreTransitions = disableTransitionsTemporarily()
    if (shouldSyncPalette && typeof document !== "undefined") {
      document.documentElement.setAttribute(
        "data-editorial-palette",
        nextPalette
      )
      setEditorialPaletteState(nextPalette)
    }
    applyThemeToDOM(newTheme)
    setTheme(newTheme)
    setResolvedTheme(resolved)
    restoreTransitions()
  }

  const setEditorialPalette = (palette: EditorialPaletteId) => {
    const nextEditorial = getEditorialTheme(palette)
    const targetMode: ResolvedTheme = nextEditorial.isNight ? "dark" : "light"

    if (typeof window !== "undefined") {
      localStorage.setItem(EDITORIAL_PALETTE_STORAGE_KEY, palette)
      localStorage.setItem(storageKey, targetMode)
    }

    const restoreTransitions = disableTransitionsTemporarily()
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-editorial-palette", palette)
    }
    applyThemeToDOM(targetMode)
    if (typeof document !== "undefined") {
      void document.documentElement.offsetHeight
    }
    setEditorialPaletteState(palette)
    setTheme(targetMode)
    setResolvedTheme(targetMode)
    restoreTransitions()
  }

  const value = {
    theme,
    resolvedTheme,
    isDark: resolvedTheme === "dark",
    setTheme: switchTheme,
    editorialPalette,
    activeEditorialTheme: getEditorialTheme(editorialPalette),
    setEditorialPalette,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
