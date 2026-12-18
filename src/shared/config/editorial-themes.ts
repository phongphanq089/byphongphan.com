export type EditorialPaletteId =
  | "dark"
  | "light"
  | "amber"
  | "paper"
  | "cobalt"
  | "burgundy"
  | "matcha"
  | "obsidian"
  | "terracotta"
  | "ice"
  | "vermilion"
  | "moss"
  | "plum"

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
    muted: "rgba(250, 250, 250, 0.74)",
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
    muted: "rgba(10, 10, 10, 0.72)",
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
    muted: "rgba(245, 166, 35, 0.78)",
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
    muted: "rgba(24, 24, 27, 0.72)",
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
    muted: "rgba(191, 219, 254, 0.80)",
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
    muted: "rgba(247, 205, 224, 0.76)",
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
    muted: "rgba(21, 29, 5, 0.78)",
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
    muted: "rgba(148, 163, 184, 0.82)",
    border: "rgba(226, 232, 240, 0.13)",
    pill: "rgba(226, 232, 240, 0.08)",
    pillHover: "rgba(226, 232, 240, 0.16)",
    isNight: true,
    tint: [0.8, 0.9, 1.0],
    tintAmt: 0.12,
  },
  {
    id: "terracotta",
    name: "terracotta",
    bg: "#f4efe8",
    headerBg: "rgba(244, 239, 232, 0.86)",
    drawerBg: "rgba(244, 239, 232, 0.96)",
    fg: "#9e4722",
    muted: "rgba(158, 71, 34, 0.76)",
    border: "rgba(158, 71, 34, 0.16)",
    pill: "rgba(158, 71, 34, 0.08)",
    pillHover: "rgba(158, 71, 34, 0.15)",
    isNight: false,
    tint: [1.0, 0.88, 0.78],
    tintAmt: 0.18,
  },
  {
    id: "ice",
    name: "ice",
    bg: "#dce6f2",
    headerBg: "rgba(220, 230, 242, 0.86)",
    drawerBg: "rgba(220, 230, 242, 0.96)",
    fg: "#173a8a",
    muted: "rgba(23, 58, 138, 0.76)",
    border: "rgba(23, 58, 138, 0.16)",
    pill: "rgba(23, 58, 138, 0.08)",
    pillHover: "rgba(23, 58, 138, 0.15)",
    isNight: false,
    tint: [0.82, 0.9, 1.0],
    tintAmt: 0.2,
  },
  {
    id: "vermilion",
    name: "vermilion",
    bg: "#d96b38",
    headerBg: "rgba(217, 107, 56, 0.88)",
    drawerBg: "rgba(217, 107, 56, 0.96)",
    fg: "#16100c",
    muted: "rgba(22, 16, 12, 0.78)",
    border: "rgba(22, 16, 12, 0.16)",
    pill: "rgba(22, 16, 12, 0.09)",
    pillHover: "rgba(22, 16, 12, 0.16)",
    isNight: false,
    tint: [0.92, 0.64, 0.48],
    tintAmt: 0.22,
  },
  {
    id: "moss",
    name: "moss",
    bg: "#2b3022",
    headerBg: "rgba(43, 48, 34, 0.86)",
    drawerBg: "rgba(43, 48, 34, 0.95)",
    fg: "#d4f800",
    muted: "rgba(212, 248, 0, 0.76)",
    border: "rgba(212, 248, 0, 0.16)",
    pill: "rgba(212, 248, 0, 0.11)",
    pillHover: "rgba(212, 248, 0, 0.2)",
    isNight: true,
    tint: [0.84, 0.96, 0.28],
    tintAmt: 0.34,
  },
  {
    id: "plum",
    name: "plum",
    bg: "#241428",
    headerBg: "rgba(36, 20, 40, 0.86)",
    drawerBg: "rgba(36, 20, 40, 0.95)",
    fg: "#f0e29a",
    muted: "rgba(240, 226, 154, 0.76)",
    border: "rgba(240, 226, 154, 0.16)",
    pill: "rgba(240, 226, 154, 0.11)",
    pillHover: "rgba(240, 226, 154, 0.2)",
    isNight: true,
    tint: [0.94, 0.86, 0.56],
    tintAmt: 0.34,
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
