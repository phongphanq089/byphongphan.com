import { createContext, type ReactNode, useContext } from "react"

export interface EditorUploadImageContext {
  signal: AbortSignal
  onProgress: (percent: number, speedMBs: number) => void
}

export interface EditorUploadedImage {
  url: string
  altText?: string
  serverId?: string
}

export type EditorUploadImageFn = (
  file: File,
  ctx: EditorUploadImageContext
) => Promise<EditorUploadedImage>

export interface EditorMediaPickerRenderProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  value?: string
  allowedKinds?: ("image" | "video" | "audio")[]
  onSelect: (media: { url: string; altText?: string }) => void
}

export type EditorMediaPickerRenderer = (
  props: EditorMediaPickerRenderProps
) => ReactNode

interface EditorAdapterContextValue {
  onUploadImage?: EditorUploadImageFn
  renderMediaPicker?: EditorMediaPickerRenderer
}

const EditorAdapterContext = createContext<EditorAdapterContextValue>({})

export function EditorAdapterProvider({
  onUploadImage,
  renderMediaPicker,
  children,
}: EditorAdapterContextValue & { children: ReactNode }) {
  return (
    <EditorAdapterContext.Provider value={{ onUploadImage, renderMediaPicker }}>
      {children}
    </EditorAdapterContext.Provider>
  )
}

export function useEditorAdapters(): EditorAdapterContextValue {
  return useContext(EditorAdapterContext)
}
