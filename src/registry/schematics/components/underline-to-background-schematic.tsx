export function UnderlineToBackgroundSchematic() {
  return (
    <div className="flex w-full max-w-[210px] items-center justify-center select-none">
      <span className="relative inline-block px-1.5 py-0.5 text-sm font-medium text-background">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-full rounded-[3px] bg-foreground"
        />
        <span className="relative z-10">Highlight link</span>
      </span>
    </div>
  )
}

export default UnderlineToBackgroundSchematic
