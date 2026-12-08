import { Eye, EyeOff, Globe, Search, Send } from "lucide-react"
import { useState } from "react"

import { Button } from "@/registry/ui/button"
import { Card, CardContent } from "@/registry/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/registry/ui/input-group"
import { Kbd } from "@/registry/ui/kbd"

export function InputGroupDemo() {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")

  return (
    <div className="w-full max-w-md p-6">
      <Card>
        <CardContent className="flex flex-col gap-4">
          {/* Search + Kbd shortcut */}
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>
                <Search />
              </InputGroupText>
            </InputGroupAddon>
            <InputGroupInput type="search" placeholder="Search primitives..." />
            <InputGroupAddon align="inline-end">
              <Kbd>⌘K</Kbd>
            </InputGroupAddon>
          </InputGroup>

          {/* URL Prefix + Suffix */}
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <InputGroupText>
                <Globe />
                https://
              </InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="byphongphan" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>.com</InputGroupText>
            </InputGroupAddon>
          </InputGroup>

          {/* Password Toggle Button */}
          <InputGroup>
            <InputGroupInput
              type={showPassword ? "text" : "password"}
              defaultValue="super-secret-token"
              aria-label="API token"
            />
            <InputGroupAddon align="inline-end">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide token" : "Show token"}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </Button>
            </InputGroupAddon>
          </InputGroup>

          {/* Textarea with block-end footer */}
          <InputGroup>
            <InputGroupTextarea
              placeholder="Write a note or feedback..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={240}
            />
            <InputGroupAddon
              align="block-end"
              className="justify-between border-t"
            >
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {message.length}/240
              </span>
              <Button type="button" size="xs">
                <Send className="size-3" />
                Send
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </CardContent>
      </Card>
    </div>
  )
}

export default InputGroupDemo
