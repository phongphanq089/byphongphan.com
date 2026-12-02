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

/**
 * Shared registry of per-component Customize schemas, keyed by registry slug.
 * Any component registered here automatically renders the Glass Customize
 * popover in the UI Studio.
 */
export const COMPONENT_SETTINGS: Record<string, StudioComponentSettingsConfig> =
  {
    "macos-toast": MACOS_TOAST_SETTINGS,
  }
