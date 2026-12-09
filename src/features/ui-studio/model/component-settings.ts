import type {
  StudioComponentSettingsConfig,
  StudioControlSchema,
  StudioControlValue,
} from "./types"

/**
 * Generates a clean JSX props snippet from a component's current settings,
 * omitting props that still match their default values.
 */
export function formatSettingsAsJsx(
  componentName: string,
  controls: readonly StudioControlSchema[],
  values: Readonly<Record<string, StudioControlValue>>
): string {
  const propsLines: string[] = []

  for (const control of controls) {
    const current = values[control.key] ?? control.default
    if (current === control.default) continue

    if (typeof current === "boolean") {
      propsLines.push(current ? `  ${control.key}` : `  ${control.key}={false}`)
    } else if (typeof current === "number") {
      propsLines.push(`  ${control.key}={${current}}`)
    } else {
      propsLines.push(`  ${control.key}="${current}"`)
    }
  }

  if (propsLines.length === 0) {
    return `<${componentName} />`
  }

  return `<${componentName}\n${propsLines.join("\n")}\n/>`
}

export const MACOS_TOAST_SETTINGS: StudioComponentSettingsConfig = {
  componentName: "MacOSToaster",
  controls: [
    {
      key: "position",
      label: "Position",
      group: "Placement",
      type: "select",
      default: "top-center",
      options: [
        { value: "top-right", label: "Top Right" },
        { value: "top-center", label: "Top Center" },
        { value: "top-left", label: "Top Left" },
        { value: "bottom-right", label: "Bottom Right" },
        { value: "bottom-center", label: "Bottom Center" },
        { value: "bottom-left", label: "Bottom Left" },
      ],
    },
    {
      key: "expandByDefault",
      label: "Always expand",
      group: "Placement",
      type: "boolean",
      default: false,
    },
    {
      key: "material",
      label: "Material",
      group: "Surface",
      type: "radio",
      default: "frosted",
      options: [
        { value: "frosted", label: "Frosted" },
        { value: "solid", label: "Solid" },
      ],
    },
    {
      key: "theme",
      label: "Theme",
      group: "Surface",
      type: "radio",
      default: "auto",
      options: [
        { value: "auto", label: "Auto" },
        { value: "dark", label: "Dark" },
        { value: "light", label: "Light" },
      ],
    },
    {
      key: "maxVisible",
      label: "Max stacked",
      group: "Behavior",
      type: "number",
      default: 3,
      min: 1,
      max: 5,
      step: 1,
    },
    {
      key: "soundEnabled",
      label: "Sound effects",
      group: "Behavior",
      type: "boolean",
      default: true,
    },
  ],
}

export const FILE_UPLOAD_SETTINGS: StudioComponentSettingsConfig = {
  componentName: "FileUpload",
  controls: [
    {
      key: "maxConcurrent",
      label: "Concurrent slots",
      group: "Queue",
      type: "slider",
      default: 2,
      min: 1,
      max: 4,
      step: 1,
    },
    {
      key: "maxFiles",
      label: "Max files",
      group: "Queue",
      type: "slider",
      default: 5,
      min: 1,
      max: 10,
      step: 1,
    },
    {
      key: "maxSizeMB",
      label: "Max size",
      group: "Queue",
      type: "slider",
      default: 5,
      min: 1,
      max: 20,
      step: 1,
      unit: " MB",
    },
    {
      key: "mimePreset",
      label: "Allowed formats",
      group: "Behavior",
      type: "select",
      default: "standard",
      options: [
        { value: "standard", label: "Images, PDF & Audio" },
        { value: "images", label: "Images only" },
        { value: "docs", label: "PDF only" },
        { value: "all", label: "All formats" },
      ],
    },
    {
      key: "mode",
      label: "Upload mode",
      group: "Behavior",
      type: "radio",
      default: "simulated",
      options: [
        { value: "simulated", label: "Simulated" },
        { value: "error", label: "Error (65%)" },
        { value: "xhr", label: "Real XHR" },
      ],
    },
    {
      key: "serverDelayMs",
      label: "Server delay",
      group: "Behavior",
      type: "slider",
      default: 900,
      min: 200,
      max: 3000,
      step: 100,
      unit: " ms",
    },
  ],
}

/**
 * Shared registry of per-component Customize schemas, keyed by registry slug.
 * Any component registered here automatically renders the Glass Customize
 * popover in the UI Studio.
 */
export const COMPONENT_SETTINGS: Record<string, StudioComponentSettingsConfig> =
  {
    "macos-toast": MACOS_TOAST_SETTINGS,
    "file-upload": FILE_UPLOAD_SETTINGS,
  }
