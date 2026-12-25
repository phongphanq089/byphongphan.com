export function SwooshTextSchematic() {
  return (
    <div className="flex w-full max-w-[210px] items-center justify-center gap-1.5 select-none">
      <span className="-skew-x-12 text-base font-semibold tracking-tight text-foreground">
        SWOOSH
      </span>
      <span className="h-px w-6 bg-gradient-to-l from-foreground/60 to-transparent" />
    </div>
  )
}

export default SwooshTextSchematic
