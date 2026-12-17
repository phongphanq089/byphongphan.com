export type EditorialPaletteId =
  | "dark"
  | "light"
  | "amber"
  | "paper"
  | "cobalt"
  | "burgundy"
  | "matcha"
  | "obsidian"

export type EditorialTheme = {
  id: EditorialPaletteId
  name: string
  bg: string
  headerBg: string
  drawerBg: string
  fg: string
  muted: string
  border: string
  pill: string
  pillHover: string
  isNight: boolean
  tint: readonly [number, number, number]
  tintAmt: number
}

export const DEFAULT_EDITORIAL_PALETTE: EditorialPaletteId = "dark"

export const EDITORIAL_PALETTE_STORAGE_KEY = "pp-editorial-palette"

export const EDITORIAL_THEMES: readonly EditorialTheme[] = [
  {
    id: "dark",
    name: "dark",
    bg: "#0a0a0a",
    headerBg: "rgba(10, 10, 10, 0.85)",
    drawerBg: "rgba(14, 14, 14, 0.95)",
    fg: "#fafafa",
    muted: "rgba(250, 250, 250, 0.62)",
    border: "rgba(255, 255, 255, 0.14)",
    pill: "rgba(255, 255, 255, 0.08)",
    pillHover: "rgba(255, 255, 255, 0.16)",
    isNight: true,
    tint: [1.0, 1.0, 1.0],
    tintAmt: 0.0,
  },
  {
    id: "light",
    name: "light",
    bg: "#ffffff",
    headerBg: "rgba(255, 255, 255, 0.86)",
    drawerBg: "rgba(255, 255, 255, 0.96)",
    fg: "#0a0a0a",
    muted: "rgba(10, 10, 10, 0.58)",
    border: "rgba(10, 10, 10, 0.12)",
    pill: "rgba(10, 10, 10, 0.06)",
    pillHover: "rgba(10, 10, 10, 0.12)",
    isNight: false,
    tint: [1.0, 1.0, 1.0],
    tintAmt: 0.0,
  },
  {
    id: "amber",
    name: "amber",
    bg: "#120d02",
    headerBg: "rgba(18, 13, 2, 0.84)",
    drawerBg: "rgba(22, 16, 3, 0.94)",
    fg: "#f5a623",
    muted: "rgba(245, 166, 35, 0.65)",
    border: "rgba(245, 166, 35, 0.17)",
    pill: "rgba(245, 166, 35, 0.13)",
    pillHover: "rgba(245, 166, 35, 0.22)",
    isNight: true,
    tint: [1.0, 0.68, 0.24],
    tintAmt: 0.42,
  },
  {
    id: "paper",
    name: "paper",
    bg: "#f5f4ef",
    headerBg: "rgba(245, 244, 239, 0.86)",
    drawerBg: "rgba(245, 244, 239, 0.95)",
    fg: "#18181b",
    muted: "rgba(24, 24, 27, 0.58)",
    border: "rgba(24, 24, 27, 0.12)",
    pill: "rgba(24, 24, 27, 0.06)",
    pillHover: "rgba(24, 24, 27, 0.12)",
    isNight: false,
    tint: [1.0, 1.0, 1.0],
    tintAmt: 0.0,
  },
  {
    id: "cobalt",
    name: "cobalt",
    bg: "#0c2778",
    headerBg: "rgba(12, 39, 120, 0.85)",
    drawerBg: "rgba(10, 32, 102, 0.95)",
    fg: "#e6f0ff",
    muted: "rgba(191, 219, 254, 0.70)",
    border: "rgba(219, 234, 254, 0.18)",
    pill: "rgba(219, 234, 254, 0.12)",
    pillHover: "rgba(219, 234, 254, 0.22)",
    isNight: true,
    tint: [0.46, 0.72, 1.0],
    tintAmt: 0.44,
  },
  {
    id: "burgundy",
    name: "burgundy",
    bg: "#2b0815",
    headerBg: "rgba(43, 8, 21, 0.85)",
    drawerBg: "rgba(48, 10, 24, 0.95)",
    fg: "#f7cde0",
    muted: "rgba(247, 205, 224, 0.62)",
    border: "rgba(247, 205, 224, 0.16)",
    pill: "rgba(247, 205, 224, 0.11)",
    pillHover: "rgba(247, 205, 224, 0.20)",
    isNight: true,
    tint: [0.95, 0.45, 0.65],
    tintAmt: 0.36,
  },
  {
    id: "matcha",
    name: "matcha",
    bg: "#7d9e19",
    headerBg: "rgba(125, 158, 25, 0.85)",
    drawerBg: "rgba(114, 145, 20, 0.95)",
    fg: "#151d05",
    muted: "rgba(21, 29, 5, 0.68)",
    border: "rgba(21, 29, 5, 0.18)",
    pill: "rgba(21, 29, 5, 0.10)",
    pillHover: "rgba(21, 29, 5, 0.17)",
    isNight: false,
    tint: [0.9, 1.0, 0.62],
    tintAmt: 0.22,
  },
  {
    id: "obsidian",
    name: "obsidian",
    bg: "#0a0d16",
    headerBg: "rgba(10, 13, 22, 0.85)",
    drawerBg: "rgba(13, 17, 28, 0.95)",
    fg: "#f1f5f9",
    muted: "rgba(148, 163, 184, 0.76)",
    border: "rgba(226, 232, 240, 0.13)",
    pill: "rgba(226, 232, 240, 0.08)",
    pillHover: "rgba(226, 232, 240, 0.16)",
    isNight: true,
    tint: [0.8, 0.9, 1.0],
    tintAmt: 0.12,
  },
] as const

const EDITORIAL_THEME_MAP = new Map<EditorialPaletteId, EditorialTheme>(
  EDITORIAL_THEMES.map((theme) => [theme.id, theme])
)

export function isEditorialPaletteId(
  value: string | null | undefined
): value is EditorialPaletteId {
  if (!value) return false
  return EDITORIAL_THEME_MAP.has(value as EditorialPaletteId)
}

export function getEditorialTheme(
  id: string | null | undefined
): EditorialTheme {
  if (isEditorialPaletteId(id)) {
    return EDITORIAL_THEME_MAP.get(id)!
  }
  return EDITORIAL_THEME_MAP.get(DEFAULT_EDITORIAL_PALETTE)!
}
