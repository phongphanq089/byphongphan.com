import { cn } from "cn"
import * as React from "react"
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react"

import {
  type FocusUpdater,
  type RegisteredRulerWheelItem,
  RulerWheelContext,
  type ScaleUpdater,
} from "./context"
import {
  applyRubberBand,
  computeItemTransform,
  prefersReducedMotion,
  projectLandingIndex,
  shortestDistance,
  stepCriticallyDampedSpring,
  wrapIndex,
} from "./physics"
import { createRulerWheelSoundController } from "./sound"
import type { RulerWheelHandle, RulerWheelRootProps } from "./types"

const DRAG_THRESHOLD_PX = 6

export function RulerWheelRoot({
  ref,
  value: controlledValue,
  defaultValue,
  defaultIndex = 0,
  onValueChange,
  onSelect,
  onSoundPulse,
  rulerSide = "right",
  curve = "curved",
  radius = 290,
  arcStepDeg = 8.5,
  activeOffset = 18,
  itemSpacing = 56,
  visibleRange = 4.2,
  subTicksPerItem = 4,
  scrollSpeed = 0.0045,
  dragSpeed = 0.018,
  snap = true,
  infinite = true,
  activationMode = "instant",
  sound = "knob",
  haptics = true,
  volume = 0.85,
  playSubTickSound = true,
  className,
  children,
  ...props
}: RulerWheelRootProps): React.ReactElement {
  const itemsRef = useRef<RegisteredRulerWheelItem[]>([])
  const scaleUpdaterRef = useRef<ScaleUpdater | null>(null)
  const focusUpdaterRef = useRef<FocusUpdater | null>(null)

  const [itemCount, setItemCount] = useState(0)
  const [activeIndex, setActiveIndex] = useState(defaultIndex)
  const [muted, setMuted] = useState(sound === false)

  const rotPosRef = useRef(defaultIndex)
  const velocityPerSecRef = useRef(0)
  const targetIndexRef = useRef<number | null>(null)
  const animFrameRef = useRef<number | null>(null)
  const lastFrameTimeRef = useRef(0)

  const isPointerDownRef = useRef(false)
  const hasCapturedRef = useRef(false)
  const hasDraggedRef = useRef(false)
  const horizontalLockedOutRef = useRef(false)
  const lastDragReleaseTimeRef = useRef(0)
  const dragStartXRef = useRef(0)
  const dragStartYRef = useRef(0)
  const dragStartRotRef = useRef(defaultIndex)
  const prevRotRef = useRef(defaultIndex)
  const lastMoveTimeRef = useRef(0)
  const velocitySamplesRef = useRef<Array<{ velPerSec: number }>>([])

  const lastMajorSoundIdxRef = useRef(defaultIndex)
  const lastSubSoundIdxRef = useRef(defaultIndex * subTicksPerItem)
  const initializedFromDefaultRef = useRef(false)

  const soundController = useMemo(
    () =>
      createRulerWheelSoundController({
        profile: sound,
        enabled: sound !== false,
        volume,
        haptics,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    soundController.setConfig({
      profile: sound,
      enabled: !muted && sound !== false,
      volume,
      haptics,
    })
  }, [soundController, sound, muted, volume, haptics])

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current)
      }
      soundController.destroy()
    }
  }, [soundController])

  const configRef = useRef({
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    activeOffset,
    itemSpacing,
    visibleRange,
    subTicksPerItem,
    scrollSpeed,
    dragSpeed,
    snap,
    infinite,
    activationMode,
    playSubTickSound,
  })

  configRef.current = {
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    activeOffset,
    itemSpacing,
    visibleRange,
    subTicksPerItem,
    scrollSpeed,
    dragSpeed,
    snap,
    infinite,
    activationMode,
    playSubTickSound,
  }

  const applyItemTransforms = useCallback((currentRot: number) => {
    const items = itemsRef.current
    const count = items.length
    if (count === 0) return

    const {
      rulerSide: side,
      curve: curveMode,
      radius: r,
      arcStepDeg: stepDeg,
      activeOffset: popOffset,
      itemSpacing: spacing,
      visibleRange: vis,
      infinite: isInf,
    } = configRef.current

    const reduced = prefersReducedMotion()

    for (let i = 0; i < count; i++) {
      const el = items[i]?.element
      if (!el) continue

      const dist = shortestDistance(i - currentRot, count, isInf)
      const computed = computeItemTransform({
        dist,
        rulerSide: side,
        curve: curveMode,
        radius: r,
        arcStepDeg: stepDeg,
        activeOffset: popOffset,
        itemSpacing: spacing,
        visibleRange: vis,
        reducedMotion: reduced,
      })

      if (!computed.visible) {
        if (el.style.visibility !== "hidden") {
          el.style.visibility = "hidden"
          el.style.pointerEvents = "none"
        }
        continue
      }

      if (el.style.visibility !== "visible") {
        el.style.visibility = "visible"
        el.style.pointerEvents = "auto"
      }

      el.style.transform = computed.transform
      el.style.opacity = computed.opacity.toFixed(3)
    }
  }, [])

  const applyAllTransforms = useCallback(
    (currentRot: number, currentVelPerSec: number) => {
      applyItemTransforms(currentRot)
      scaleUpdaterRef.current?.(currentRot, currentVelPerSec)
      focusUpdaterRef.current?.(currentVelPerSec)
    },
    [applyItemTransforms]
  )

  const checkSoundAndActive = useCallback(
    (currentRot: number, currentVelPerSec: number) => {
      const count = itemsRef.current.length
      if (count === 0) return

      const {
        subTicksPerItem: subs,
        infinite: isInf,
        playSubTickSound: subSound,
      } = configRef.current

      const rawMajorIdx = Math.round(currentRot)
      const rawSubIdx = Math.round(currentRot * subs)

      if (rawMajorIdx !== lastMajorSoundIdxRef.current) {
        lastMajorSoundIdxRef.current = rawMajorIdx
        lastSubSoundIdxRef.current = rawSubIdx
        soundController.playTick(true, currentVelPerSec * 0.08)
        onSoundPulse?.("major", Math.abs(currentVelPerSec))
      } else if (subSound && rawSubIdx !== lastSubSoundIdxRef.current) {
        lastSubSoundIdxRef.current = rawSubIdx
        soundController.playTick(false, currentVelPerSec * 0.08)
        onSoundPulse?.("sub", Math.abs(currentVelPerSec))
      }

      const wrappedIdx = wrapIndex(rawMajorIdx, count, isInf)
      setActiveIndex((prev) => (prev === wrappedIdx ? prev : wrappedIdx))
    },
    [soundController, onSoundPulse]
  )

  const stepPhysics = useCallback(
    (timestamp: number) => {
      if (!lastFrameTimeRef.current) lastFrameTimeRef.current = timestamp
      const dtMs = Math.min(
        Math.max(timestamp - lastFrameTimeRef.current, 1),
        32
      )
      lastFrameTimeRef.current = timestamp
      const dtSec = dtMs / 1000

      const count = itemsRef.current.length
      const { snap: shouldSnap, infinite: isInf } = configRef.current

      let keepGoing = false

      if (isPointerDownRef.current && hasDraggedRef.current) {
        keepGoing = true
      } else if (targetIndexRef.current !== null && count > 0) {
        const currentRot = rotPosRef.current
        const diff = shortestDistance(
          targetIndexRef.current - currentRot,
          count,
          isInf
        )
        const targetPos = currentRot + diff
        const spring = stepCriticallyDampedSpring(
          currentRot,
          velocityPerSecRef.current,
          targetPos,
          dtSec,
          210
        )

        rotPosRef.current = spring.pos
        velocityPerSecRef.current = spring.velocity

        if (spring.settled) {
          rotPosRef.current = wrapIndex(targetIndexRef.current, count, isInf)
          targetIndexRef.current = null
          velocityPerSecRef.current = 0
        } else {
          keepGoing = true
        }
      } else if (Math.abs(velocityPerSecRef.current) > 0.04) {
        rotPosRef.current += velocityPerSecRef.current * dtSec
        if (!isInf && count > 0) {
          if (rotPosRef.current < 0) {
            rotPosRef.current *= 0.55
            velocityPerSecRef.current *= 0.45
          } else if (rotPosRef.current > count - 1) {
            rotPosRef.current =
              count - 1 + (rotPosRef.current - (count - 1)) * 0.55
            velocityPerSecRef.current *= 0.45
          }
        }
        velocityPerSecRef.current *= Math.exp(-4.2 * dtSec)
        keepGoing = true
      } else {
        velocityPerSecRef.current = 0
        if (shouldSnap && count > 0) {
          const nearest = wrapIndex(Math.round(rotPosRef.current), count, isInf)
          const diff = shortestDistance(
            nearest - rotPosRef.current,
            count,
            isInf
          )
          if (Math.abs(diff) > 0.001) {
            targetIndexRef.current = rotPosRef.current + diff
            keepGoing = true
          } else {
            rotPosRef.current = nearest
          }
        }
      }

      applyAllTransforms(rotPosRef.current, velocityPerSecRef.current)
      checkSoundAndActive(rotPosRef.current, velocityPerSecRef.current)

      if (keepGoing) {
        animFrameRef.current = requestAnimationFrame(stepPhysics)
      } else {
        animFrameRef.current = null
        lastFrameTimeRef.current = 0
        applyAllTransforms(rotPosRef.current, 0)
      }
    },
    [applyAllTransforms, checkSoundAndActive]
  )

  const scheduleLoop = useCallback(() => {
    if (animFrameRef.current === null) {
      lastFrameTimeRef.current = 0
      animFrameRef.current = requestAnimationFrame(stepPhysics)
    }
  }, [stepPhysics])

  const scrollToIndex = useCallback(
    (index: number) => {
      const count = itemsRef.current.length
      if (count === 0) return

      const clampedTarget = infinite
        ? index
        : Math.max(0, Math.min(count - 1, index))

      if (prefersReducedMotion()) {
        const wrapped = wrapIndex(clampedTarget, count, infinite)
        rotPosRef.current = wrapped
        velocityPerSecRef.current = 0
        targetIndexRef.current = null
        applyAllTransforms(wrapped, 0)
        checkSoundAndActive(wrapped, 0)
        return
      }

      targetIndexRef.current = clampedTarget
      scheduleLoop()
    },
    [infinite, applyAllTransforms, checkSoundAndActive, scheduleLoop]
  )

  const getItemIndex = useCallback((val: string) => {
    return itemsRef.current.findIndex((item) => item.value === val)
  }, [])

  const scrollToValue = useCallback(
    (val: string) => {
      const idx = getItemIndex(val)
      if (idx !== -1) scrollToIndex(idx)
    },
    [getItemIndex, scrollToIndex]
  )

  const next = useCallback(() => {
    soundController.unlock()
    scrollToIndex(Math.round(rotPosRef.current) + 1)
  }, [soundController, scrollToIndex])

  const prev = useCallback(() => {
    soundController.unlock()
    scrollToIndex(Math.round(rotPosRef.current) - 1)
  }, [soundController, scrollToIndex])

  const activeValue = itemsRef.current[activeIndex]?.value
  const initialValue = controlledValue ?? defaultValue

  const prevActiveRef = useRef(activeIndex)
  useEffect(() => {
    if (prevActiveRef.current !== activeIndex) {
      prevActiveRef.current = activeIndex
      const val = itemsRef.current[activeIndex]?.value
      if (val !== undefined) {
        onValueChange?.(val, activeIndex)
      }
    }
  }, [activeIndex, onValueChange])

  // Sync controlled value when updated externally
  useEffect(() => {
    if (controlledValue === undefined) return
    const idx = itemsRef.current.findIndex(
      (item) => item.value === controlledValue
    )
    if (idx !== -1 && idx !== activeIndex) {
      scrollToIndex(idx)
    }
  }, [controlledValue, activeIndex, scrollToIndex])

  // Sync initial defaultValue once items register
  useEffect(() => {
    if (initializedFromDefaultRef.current || itemCount === 0) return
    initializedFromDefaultRef.current = true
    const targetVal = controlledValue ?? defaultValue
    if (targetVal !== undefined) {
      const idx = itemsRef.current.findIndex((item) => item.value === targetVal)
      if (idx !== -1) {
        rotPosRef.current = idx
        lastMajorSoundIdxRef.current = idx
        lastSubSoundIdxRef.current = idx * subTicksPerItem
        setActiveIndex(idx)
        applyAllTransforms(idx, 0)
        return
      }
    }
    applyAllTransforms(rotPosRef.current, 0)
  }, [
    itemCount,
    controlledValue,
    defaultValue,
    subTicksPerItem,
    applyAllTransforms,
  ])

  useEffect(() => {
    applyAllTransforms(rotPosRef.current, 0)
  }, [
    rulerSide,
    curve,
    radius,
    arcStepDeg,
    activeOffset,
    itemSpacing,
    visibleRange,
    subTicksPerItem,
    applyAllTransforms,
  ])

  const registerItem = useCallback(
    (itemValue: string, element: HTMLElement | null, disabled = false) => {
      if (!element) {
        return () => {}
      }

      const existingIdx = itemsRef.current.findIndex(
        (entry) => entry.element === element
      )
      if (existingIdx !== -1) {
        itemsRef.current[existingIdx] = {
          value: itemValue,
          disabled,
          element,
        }
      } else {
        itemsRef.current.push({ value: itemValue, disabled, element })
        itemsRef.current.sort((a, b) => {
          if (a.element === b.element) return 0
          const pos = a.element.compareDocumentPosition(b.element)
          return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
        })
      }

      setItemCount(itemsRef.current.length)
      applyItemTransforms(rotPosRef.current)

      return () => {
        const nextItems = itemsRef.current.filter(
          (entry) => entry.element !== element
        )
        if (nextItems.length !== itemsRef.current.length) {
          itemsRef.current = nextItems
          setItemCount(nextItems.length)
        }
      }
    },
    [applyItemTransforms]
  )

  const registerScaleUpdater = useCallback((updater: ScaleUpdater | null) => {
    scaleUpdaterRef.current = updater
    if (updater) {
      updater(rotPosRef.current, 0)
    }
  }, [])

  const registerFocusUpdater = useCallback((updater: FocusUpdater | null) => {
    focusUpdaterRef.current = updater
  }, [])

  const activateItem = useCallback(
    (
      itemValue: string,
      index: number,
      event: React.SyntheticEvent | KeyboardEvent
    ) => {
      scrollToIndex(index)
      soundController.playSelect()
      onSoundPulse?.("select", 1)
      onValueChange?.(itemValue, index)
      onSelect?.(itemValue, index, event)
    },
    [scrollToIndex, soundController, onSoundPulse, onValueChange, onSelect]
  )

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault()
      soundController.unlock()
      targetIndexRef.current = null
      const step = e.deltaY * configRef.current.scrollSpeed
      rotPosRef.current += step
      velocityPerSecRef.current = step * 18
      scheduleLoop()
    },
    [soundController, scheduleLoop]
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== undefined && e.button !== 0) return
      soundController.unlock()

      // Immediately catch any in-flight coasting or spring snap
      targetIndexRef.current = null
      velocityPerSecRef.current = 0

      isPointerDownRef.current = true
      hasCapturedRef.current = false
      hasDraggedRef.current = false
      horizontalLockedOutRef.current = false

      dragStartXRef.current = e.clientX
      dragStartYRef.current = e.clientY
      dragStartRotRef.current = rotPosRef.current
      prevRotRef.current = rotPosRef.current
      lastMoveTimeRef.current = performance.now()
      velocitySamplesRef.current = []
    },
    [soundController]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isPointerDownRef.current || horizontalLockedOutRef.current) return

      const deltaX = e.clientX - dragStartXRef.current
      const deltaY = e.clientY - dragStartYRef.current
      const dist = Math.hypot(deltaX, deltaY)

      if (!hasDraggedRef.current && dist > DRAG_THRESHOLD_PX) {
        // Directional intent lock: yield to parent horizontal gestures (e.g. drawer swipe)
        if (Math.abs(deltaX) > Math.abs(deltaY) * 1.35) {
          horizontalLockedOutRef.current = true
          isPointerDownRef.current = false
          return
        }

        hasDraggedRef.current = true
        targetIndexRef.current = null
        velocityPerSecRef.current = 0

        if (!hasCapturedRef.current) {
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
            hasCapturedRef.current = true
          } catch {
            // Ignore capture errors on synthetic events
          }
        }
      }

      if (!hasDraggedRef.current) return

      const now = performance.now()
      const dtSec = Math.max((now - lastMoveTimeRef.current) / 1000, 0.004)
      lastMoveTimeRef.current = now

      const rawNextRot =
        dragStartRotRef.current - deltaY * configRef.current.dragSpeed
      const count = itemsRef.current.length
      const nextRot =
        !configRef.current.infinite && count > 0
          ? applyRubberBand(rawNextRot, 0, count - 1, 0.35)
          : rawNextRot
      const rotDelta = nextRot - prevRotRef.current
      const instVelPerSec = rotDelta / dtSec

      velocitySamplesRef.current.push({ velPerSec: instVelPerSec })
      if (velocitySamplesRef.current.length > 5) {
        velocitySamplesRef.current.shift()
      }

      let weightedSum = 0
      let totalWeight = 0
      velocitySamplesRef.current.forEach((sample, idx) => {
        const w = idx + 1
        weightedSum += sample.velPerSec * w
        totalWeight += w
      })

      velocityPerSecRef.current =
        totalWeight > 0 ? weightedSum / totalWeight : instVelPerSec
      prevRotRef.current = nextRot
      rotPosRef.current = nextRot

      // Immediate zero-latency tracking under finger/cursor
      applyAllTransforms(nextRot, velocityPerSecRef.current)
      checkSoundAndActive(nextRot, velocityPerSecRef.current)
      scheduleLoop()
    },
    [applyAllTransforms, checkSoundAndActive, scheduleLoop]
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isPointerDownRef.current) return
      isPointerDownRef.current = false

      if (hasCapturedRef.current) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId)
        } catch {
          // Ignore release errors
        }
        hasCapturedRef.current = false
      }

      if (hasDraggedRef.current) {
        const now = performance.now()
        lastDragReleaseTimeRef.current = now

        // Prevent stale fling when user holds still before lifting finger
        if (now - lastMoveTimeRef.current > 85) {
          velocityPerSecRef.current = 0
        }

        const count = itemsRef.current.length
        if (configRef.current.snap && count > 0) {
          if (prefersReducedMotion()) {
            const snapped = wrapIndex(
              Math.round(rotPosRef.current),
              count,
              configRef.current.infinite
            )
            rotPosRef.current = snapped
            velocityPerSecRef.current = 0
            targetIndexRef.current = null
            applyAllTransforms(snapped, 0)
            checkSoundAndActive(snapped, 0)
            return
          }

          targetIndexRef.current = projectLandingIndex(
            rotPosRef.current,
            velocityPerSecRef.current,
            count,
            configRef.current.infinite
          )
        }
        scheduleLoop()
      }
    },
    [applyAllTransforms, checkSoundAndActive, scheduleLoop]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const count = itemsRef.current.length
      if (count === 0) return

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault()
        next()
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault()
        prev()
      } else if (e.key === "Home") {
        e.preventDefault()
        scrollToIndex(0)
      } else if (e.key === "End") {
        e.preventDefault()
        scrollToIndex(count - 1)
      } else if (e.key === "Enter" || e.key === " ") {
        const currentItem = itemsRef.current[activeIndex]
        if (currentItem && !currentItem.disabled) {
          e.preventDefault()
          activateItem(currentItem.value, activeIndex, e)
        }
      }
    },
    [next, prev, scrollToIndex, activeIndex, activateItem]
  )

  const toggleMute = useCallback(() => {
    setMuted((prevMuted) => {
      const nextMuted = !prevMuted
      if (!nextMuted && sound !== false) {
        soundController.setConfig({ enabled: true })
        soundController.unlock()
        soundController.playTick(true, 0.4)
      }
      return nextMuted
    })
  }, [sound, soundController])

  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex,
      scrollToValue,
      next,
      prev,
      getActiveIndex: () => activeIndex,
      getActiveValue: () => itemsRef.current[activeIndex]?.value,
    }),
    [scrollToIndex, scrollToValue, next, prev, activeIndex]
  )

  const contextValue = useMemo(
    () => ({
      rulerSide,
      curve,
      radius,
      arcStepDeg,
      activeOffset,
      itemSpacing,
      visibleRange,
      subTicksPerItem,
      infinite,
      snap,
      activationMode,
      soundProfile: sound,
      muted,
      activeIndex,
      activeValue,
      initialValue,
      itemCount,
      scrollToIndex,
      scrollToValue,
      next,
      prev,
      setMuted,
      toggleMute,
      hasDraggedRef,
      lastDragReleaseTimeRef,
      registerItem,
      getItemIndex,
      registerScaleUpdater,
      registerFocusUpdater,
      activateItem,
      handlePointerDown,
      handlePointerMove,
      handlePointerUp,
      handleWheel,
      handleKeyDown,
    }),
    [
      rulerSide,
      curve,
      radius,
      arcStepDeg,
      activeOffset,
      itemSpacing,
      visibleRange,
      subTicksPerItem,
      infinite,
      snap,
      activationMode,
      sound,
      muted,
      activeIndex,
      activeValue,
      initialValue,
      itemCount,
      scrollToIndex,
      scrollToValue,
      next,
      prev,
      toggleMute,
      registerItem,
      getItemIndex,
      registerScaleUpdater,
      registerFocusUpdater,
      activateItem,
      handlePointerDown,
      handlePointerMove,
      handlePointerUp,
      handleWheel,
      handleKeyDown,
    ]
  )

  return (
    <RulerWheelContext.Provider value={contextValue}>
      <div
        data-curve={curve}
        data-ruler-side={rulerSide}
        data-slot="ruler-wheel-root"
        className={cn("relative flex flex-col select-none", className)}
        {...props}
      >
        {children}
      </div>
    </RulerWheelContext.Provider>
  )
}
