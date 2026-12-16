import {
  CodeBlockCopyButton as RegistryCodeBlockCopyButton,
  type CodeBlockCopyButtonProps,
} from "@/registry/ui/code-block"
import {
  CodeBlockCommand as RegistryCodeBlockCommand,
  type CodeBlockCommandProps,
} from "@/registry/ui/code-block/code-block-command"
import { usePostHog } from "@/shared/providers/posthog-provider"

export * from "@/registry/ui/code-block"
export * from "@/registry/ui/code-block/code-block-command"

function isRegistryInstallCommand(
  name: string | undefined,
  command: string
): boolean {
  return Boolean(name) || command.includes("shadcn") || command.includes("/r/")
}

export function CodeBlockCommand({
  onCopySuccess,
  ...props
}: CodeBlockCommandProps) {
  const posthog = usePostHog()

  return (
    <RegistryCodeBlockCommand
      {...props}
      onCopySuccess={(data) => {
        if (isRegistryInstallCommand(props.name, data.command)) {
          posthog?.capture("registry_install", {
            component_name: props.name,
            package_manager: data.packageManager,
            command: data.command,
          })
        } else {
          posthog?.capture("code_copy", {
            package_manager: data.packageManager,
            command: data.command,
          })
        }
        onCopySuccess?.(data)
      }}
    />
  )
}

export function CodeBlockCopyButton({
  onCopy,
  ...props
}: CodeBlockCopyButtonProps) {
  const posthog = usePostHog()

  return (
    <RegistryCodeBlockCopyButton
      {...props}
      onCopy={(value) => {
        posthog?.capture("code_copy", {
          code_length: value.length,
        })
        onCopy?.(value)
      }}
    />
  )
}
