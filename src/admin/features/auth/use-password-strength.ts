import { useMemo } from "react"

import { PASSWORD_REQUIREMENTS, type StrengthScore } from "./auth.validate"

export function usePasswordStrength(passwordValue: string) {
  return useMemo(() => {
    const requirements = PASSWORD_REQUIREMENTS.map((req) => ({
      ...req,
      met: req.regex.test(passwordValue),
    }))

    const score = requirements.filter((req) => req.met).length as StrengthScore

    return {
      score,
      requirements,
    }
  }, [passwordValue])
}
