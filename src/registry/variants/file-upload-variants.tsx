import type { ComponentVariant } from "@/features/component-ui/types"
import { FileUploadDemo } from "@/registry/demos/components/file-upload-demo"

import FileUploadAvatar from "./file-upload/file-upload-avatar"
import FileUploadCardGrid from "./file-upload/file-upload-card-grid"
import FileUploadImageBanner from "./file-upload/file-upload-image-banner"
import FileUploadTable from "./file-upload/file-upload-table"

export const FILE_UPLOAD_VARIANTS: ComponentVariant[] = [
  {
    id: "file-upload-demo",
    title: "Dot-Matrix Queue (Default)",
    description:
      "Full-featured multi-file concurrent upload queue with LED dot-matrix progress, inline validation, and server revert.",
    component: FileUploadDemo,
  },
  {
    id: "file-upload-image-banner",
    title: "Image Banner Dropzone",
    description:
      "Single-image dropzone built headlessly with useFileUpload, displaying a full-bleed cover preview and remove action.",
    component: FileUploadImageBanner,
  },
  {
    id: "file-upload-avatar",
    title: "Avatar & Basic Image",
    description:
      "Compact avatar tile and inline upload button powered by getInputProps() and openFileDialog().",
    component: FileUploadAvatar,
  },
  {
    id: "file-upload-table",
    title: "Table Queue",
    description:
      "Structured multi-file table view with Name, Type, Size, and per-row remove actions.",
    component: FileUploadTable,
  },
  {
    id: "file-upload-card-grid",
    title: "Mixed Content Card Grid",
    description:
      "Responsive card grid showing image thumbnails alongside file-type icons and top-right remove controls.",
    component: FileUploadCardGrid,
  },
]

export {
  FileUploadAvatar,
  FileUploadCardGrid,
  FileUploadImageBanner,
  FileUploadTable,
}
