import { cn } from "@/shared/lib/utils"

import type { IconProps } from "./types"

export const Zustand = ({ size = 24, className, ...props }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    fill="none"
    width={size}
    height={size}
    className={cn("transition-colors duration-200", className)}
    {...props}
  >
    <ellipse cx="50" cy="57" rx="34" ry="30" fill="#443E38" />
    <circle cx="27" cy="30" r="10" fill="#443E38" />
    <circle cx="73" cy="30" r="10" fill="#443E38" />
    <circle cx="27" cy="30" r="5" fill="#F7EFD6" />
    <circle cx="73" cy="30" r="5" fill="#F7EFD6" />
    <ellipse cx="50" cy="64" rx="18" ry="14" fill="#F7EFD6" />
    <circle cx="38" cy="49" r="4" fill="#090706" />
    <circle cx="62" cy="49" r="4" fill="#090706" />
    <ellipse cx="50" cy="59" rx="5.5" ry="4" fill="#090706" />
    <path
      d="M44 66c2 3 10 3 12 0"
      stroke="#090706"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
)
