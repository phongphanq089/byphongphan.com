export function UnderlineAnimationSchematic() {
  return (
    <div className="flex w-full max-w-[210px] items-center justify-center select-none">
      <span className="relative pb-1 text-sm font-medium text-foreground">
        Read documentation
        <span className="absolute bottom-0 left-0 h-[1.5px] w-3/4 bg-foreground" />
      </span>
    </div>
  )
}

export default UnderlineAnimationSchematic
