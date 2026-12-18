import { Check } from "lucide-react"

import { cn } from "@/shared/lib/utils"

import type { StrengthScore } from "../auth.validate"
import { usePasswordStrength } from "../use-password-strength"

const SEGMENT_TONES: Record<StrengthScore, string> = {
  0: "bg-foreground/10",
  1: "bg-foreground/35",
  2: "bg-foreground/50",
  3: "bg-foreground/70",
  4: "bg-foreground/85",
  5: "bg-foreground",
}

const STRENGTH_LABELS: Record<StrengthScore, string> = {
  0: "Required",
  1: "Weak",
  2: "Fair",
  3: "Good",
  4: "Strong",
  5: "Verified",
}

interface PasswordStrengthIndicatorProps {
  passwordValue: string
}

export function PasswordStrengthIndicator({
  passwordValue,
}: PasswordStrengthIndicatorProps) {
  const { score, requirements } = usePasswordStrength(passwordValue)

  return (
    <div className="w-full space-y-3 pt-1">
      {/* Hairline 5-segment progress bar */}
      <div className="flex w-full gap-1.5">
        {[1, 2, 3, 4, 5].map((index) => (
          <span
            key={index}
            className={cn(
              "h-[2px] w-full transition-colors duration-300",
              score >= index ? SEGMENT_TONES[score] : "bg-foreground/10"
            )}
          />
        ))}
      </div>

      {/* Minimal status row */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] tracking-[0.16em] text-foreground/40 uppercase">
          Password strength
        </span>
        <span
          className={cn(
            "text-[11px] font-medium transition-colors",
            score === 5 ? "text-foreground" : "text-foreground/65"
          )}
        >
          {STRENGTH_LABELS[score]}
        </span>
      </div>

      {/* Compact inline requirements */}
      <ul
        className="flex flex-wrap gap-x-5 gap-y-2"
        aria-label="Password requirements"
      >
        {requirements.map((req) => (
          <li key={req.id} className="inline-flex items-center gap-2">
            <span
              className={cn(
                "flex size-3.5 shrink-0 items-center justify-center rounded-full border transition-colors",
                req.met
                  ? "border-foreground/70 bg-foreground/10 text-foreground"
                  : "border-foreground/20 bg-transparent text-transparent"
              )}
            >
              <Check className="size-2 stroke-[2.5]" />
            </span>
            <span
              className={cn(
                "text-[11px] transition-colors",
                req.met ? "text-foreground/85" : "text-foreground/40"
              )}
            >
              {req.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
