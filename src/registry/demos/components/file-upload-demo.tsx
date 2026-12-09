import { useStudioStore } from "@/features/ui-studio/store/studio-store"
import {
  FileUpload,
  type SampleFileInput,
  type UploadFileItem,
  type UploadMode,
  useFileUpload,
} from "@/registry/animated/file-upload"
import { Card, CardPanel } from "@/registry/ui/card"

const SAMPLE_TRAY: SampleFileInput[] = [
  {
    name: "ui-tokens-v4.png",
    mime: "image/png",
    size: 1.8e6,
    tint: "#079455",
  },
  {
    name: "system-spec.pdf",
    mime: "application/pdf",
    size: 3.4e6,
    tint: "#D92D20",
  },
  {
    name: "4k-reel.mp4",
    mime: "video/mp4",
    size: 14.2e6,
    tint: "#155EEF",
  },
  {
    name: "setup.exe",
    mime: "application/x-msdownload",
    size: 1.2e6,
    tint: "#E11D48",
  },
]

const RESTORE_FALLBACK: UploadFileItem[] = [
  {
    id: "restored-brand-guide",
    name: "brand-guidelines-2026.pdf",
    ext: "PDF",
    mime: "application/pdf",
    size: 4.1e6,
    tint: "#D92D20",
    status: "done",
    progress: 100,
    speedMBs: 0,
    serverId: "srv_8891_pdf",
    restored: true,
  },
]

const MIME_PRESET_MAP: Record<string, string[]> = {
  standard: ["image/*", "application/pdf", "audio/*"],
  images: ["image/*"],
  docs: ["application/pdf"],
  all: ["*/*"],
}

export function FileUploadDemo() {
  const customizerValues = useStudioStore((state) => state.customizerValues)

  const maxConcurrent =
    typeof customizerValues.maxConcurrent === "number"
      ? customizerValues.maxConcurrent
      : 2
  const maxFiles =
    typeof customizerValues.maxFiles === "number"
      ? customizerValues.maxFiles
      : 5
  const maxSizeMB =
    typeof customizerValues.maxSizeMB === "number"
      ? customizerValues.maxSizeMB
      : 5
  const serverDelayMs =
    typeof customizerValues.serverDelayMs === "number"
      ? customizerValues.serverDelayMs
      : 900
  const mode = (customizerValues.mode as UploadMode | undefined) ?? "simulated"
  const mimePreset =
    typeof customizerValues.mimePreset === "string"
      ? customizerValues.mimePreset
      : "standard"
  const allowedMimes = MIME_PRESET_MAP[mimePreset] ?? MIME_PRESET_MAP.standard

  const upload = useFileUpload({
    initialFiles: RESTORE_FALLBACK,
    maxFiles,
    maxConcurrent,
    maxSizeMB,
    allowedMimes,
    serverDelayMs,
    mode,
    storageKey: null,
  })

  return (
    <div className="w-full max-w-xl p-4 sm:p-6">
      <Card>
        <CardPanel className="p-5">
          <FileUpload
            controller={upload}
            restoreFallback={RESTORE_FALLBACK}
            sampleTray={SAMPLE_TRAY}
          />
        </CardPanel>
      </Card>
    </div>
  )
}
