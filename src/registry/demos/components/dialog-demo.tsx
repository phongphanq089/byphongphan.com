import { Check, Copy, FileText, Pencil, Share2, Trash2 } from "lucide-react"
import { useState } from "react"

import { Button } from "@/registry/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/ui/dialog"
import { Input } from "@/registry/ui/input"
import { Label } from "@/registry/ui/label"

export function DialogDemo() {
  const [copied, setCopied] = useState(false)
  const shareUrl = "https://byphongphan.com/ui/primitives/dialog"

  const handleCopy = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-6">
      {/* Form Modal */}
      <Dialog>
        <DialogTrigger
          render={
            <Button variant="outline">
              <Pencil className="size-3.5" />
              Edit Profile
            </Button>
          }
        />
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Make changes to your profile here. Click save when you&apos;re
              done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-1">
            <div className="grid gap-1.5">
              <Label htmlFor="dialog-name">Name</Label>
              <Input id="dialog-name" defaultValue="Phong Phan" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="dialog-username">Username</Label>
              <Input id="dialog-username" defaultValue="@byphongphan" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <DialogClose render={<Button>Save changes</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Link */}
      <Dialog>
        <DialogTrigger
          render={
            <Button variant="outline">
              <Share2 className="size-3.5" />
              Share Link
            </Button>
          }
        />
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share link</DialogTitle>
            <DialogDescription>
              Anyone with this link can view this primitive in the UI Studio.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <Input readOnly value={shareUrl} className="font-mono text-xs" />
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={handleCopy}
              aria-label="Copy link"
            >
              {copied ? (
                <Check className="size-4 text-emerald-500" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
          </div>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>

      {/* Scrollable Body */}
      <Dialog>
        <DialogTrigger
          render={
            <Button variant="outline">
              <FileText className="size-3.5" />
              Release Notes
            </Button>
          }
        />
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Terms of Service</DialogTitle>
            <DialogDescription>
              Scrollable content stays constrained within the modal viewport.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-60 space-y-4 overflow-y-auto pr-2 text-xs leading-relaxed text-muted-foreground">
            <div className="space-y-1.5">
              <p className="font-medium text-foreground">
                1. Primitives & Accessibility
              </p>
              <p>
                Primitives are built directly on Base UI for reliable keyboard
                navigation, focus trapping, and screen-reader semantics across
                every interactive state.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-medium text-foreground">
                2. Design Tokens & Theming
              </p>
              <p>
                Every component uses semantic CSS variables so light and dark
                themes stay balanced without hardcoded colors or contrast
                regressions.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-medium text-foreground">3. CLI Distribution</p>
              <p>
                You can install any primitive individually via the shadcn CLI or
                copy the source directly into your project with zero hidden
                runtime lock-in.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-medium text-foreground">
                4. Motion & Overlays
              </p>
              <p>
                Nested overlays, backdrop blur, and spring motion curves are
                calibrated to keep interactions snappy across desktop and mobile
                viewports.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-medium text-foreground">
                5. Browser Compatibility
              </p>
              <p>
                Tested across modern Chromium, Firefox, and Safari releases with
                safe-area inset support and reduced-motion fallbacks.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-medium text-foreground">
                6. Maintenance & Versioning
              </p>
              <p>
                Each primitive lives as self-contained source code in your
                repository, making upgrades, token overrides, and custom
                extensions straightforward.
              </p>
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Decline</Button>} />
            <DialogClose render={<Button>Accept</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation */}
      <Dialog>
        <DialogTrigger
          render={
            <Button variant="destructive">
              <Trash2 className="size-3.5" />
              Delete Project
            </Button>
          }
        />
        <DialogContent className="sm:max-w-sm" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Delete project?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your
              project and remove its registry entries.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <DialogClose
              render={<Button variant="destructive">Delete</Button>}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DialogDemo
