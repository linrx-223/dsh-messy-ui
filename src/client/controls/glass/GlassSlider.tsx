/**
 * The reference site's glass range slider (GlassSlider.vue, MIT): a flat
 * track with a white resting thumb that swells into a clear lens while held,
 * with velocity-driven squash and stretch. The shell's range inputs are
 * replaced by this control.
 */
import {
  useEffect, useLayoutEffect, useRef, useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { Spring } from '../../liquid-glass/upstream/controls/glass/physics.ts'
import {
  PRESS, pressedLens, saturate, sliderOptics, stepSpring,
} from '../../liquid-glass/upstream/controls/glass/physics.ts'
import { drawTrack } from '../../liquid-glass/upstream/controls/glass/draw.ts'
import { useGlassCanvas, useGlassTheme } from './useGlassCanvas.ts'
import css from './GlassControls.module.css'

const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
const MIN_LENS = REST.h / LENS.h
const MARGIN = { x: 80, top: 80, bottom: 220 }
const HEIGHTS = { sm: 8, md: 12, lg: 18, xl: 26 } as const

export interface GlassSliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Visible label above the track. Leave empty when the row renders its own. */
  label?: string
  /** Accessible name when no visible label is rendered. */
  ariaLabel?: string
  disabled?: boolean
  size?: keyof typeof HEIGHTS
  showValue?: boolean
  /** Formats the readout; defaults to the rounded value. */
  formatValue?: (value: number) => string
  color?: string
  className?: string
  id?: string
}

/**
 * Render one reference glass slider.
 * @param props - value, bounds and change callback.
 * @returns the slider track and its readout.
 */
export function GlassSlider({
  value, onChange, min = 0, max = 100, step = 1, label, ariaLabel, disabled = false,
  size = 'md', showValue = true, formatValue, color, className, id,
}: GlassSliderProps) {
  const theme = useGlassTheme()
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  const valueRef = useRef(value)
  valueRef.current = value
  const propsRef = useRef({ min, max, step })
  propsRef.current = { min, max, step }
  const colorRef = useRef(color)
  colorRef.current = color
  const outsideRef = useRef(onChange)
  outsideRef.current = onChange

  const simRef = useRef({
    value: { x: 0, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    stretch: 0,
    pressed: false,
    started: false,
  })
  const dragRef = useRef<{
    id: number
    startX: number
    startFraction: number
    before: number
    moved: boolean
  } | null>(null)

  const unit = HEIGHTS[size] / TRACK
  const areaH = REST.h * unit + 8

  const clampFraction = (v: number): number => (max > min ? saturate((v - min) / (max - min)) : 0)
  const fraction = clampFraction(value)

  /* The glass lens is placed in the same coordinates the spec draws in. */
  const layoutRef = useRef({ areaW: 0, length: 1, fraction, areaH, unit })
  layoutRef.current = {
    areaW: width,
    length: Math.max(width / unit, 1),
    fraction,
    areaH,
    unit,
  }

  const glassCenter = (): { x: number; hx: number } => {
    const { length } = layoutRef.current
    const s = simRef.current
    const lens = pressedLens(s.press.x, REST, LENS, 1, sliderOptics)
    const pc = saturate(s.press.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    return {
      x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * pc)),
      hx: lens.hx,
    }
  }

  const { canvasRef, ready, invalidate } = useGlassCanvas(() => {
    const { areaW } = layoutRef.current
    return {
      width: areaW + MARGIN.x * 2 * unit,
      height: (MARGIN.top + MARGIN.bottom) * unit,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const s = simRef.current
        if (!s.started) {
          s.value = { x: clampFraction(valueRef.current), v: 0 }
          s.started = true
        }
        const target = clampFraction(valueRef.current)
        if (reduced) {
          s.value = { x: target, v: 0 }
          s.press = { x: s.pressed ? 1 : 0, v: 0 }
          s.stretch = 0
          return false
        }
        const { length } = layoutRef.current
        const moving = stepSpring(s.value, target, 30, 1, dt)
        const speed = s.value.v * length
        const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * 3))
        s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
        const pressing = stepSpring(s.press, s.pressed ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
        return moving || pressing || Math.abs(s.stretch) > 1e-4
      },
      draw(bg, _fg, tokens) {
        const { areaW, length } = layoutRef.current
        const s = simRef.current
        const accent = colorRef.current ?? tokens.accent
        drawTrack(bg, {
          x: MARGIN.x * unit,
          y: MARGIN.top * unit,
          length: areaW,
          height: TRACK * unit,
          fillEnd: (MARGIN.x + s.value.x * length) * unit,
          track: tokens.track,
          accent,
        })
        const center = glassCenter()
        const lens = pressedLens(s.press.x, REST, LENS, 1, sliderOptics)
        return {
          ...lens,
          x: MARGIN.x + center.x,
          y: MARGIN.top,
          stretchX: 1 + Math.abs(s.stretch),
          stretchY: 1 - Math.abs(s.stretch) * 0.45,
          shiftX: s.stretch * -60,
          frostCenter: '#ffffff',
          frostEdge: '#e9ebef',
        }
      },
    }
  })

  useLayoutEffect(() => {
    const track = trackRef.current
    if (track === null) return undefined
    const measure = (): void => {
      setWidth(current => (current === track.clientWidth ? current : track.clientWidth))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => { observer.disconnect() }
  }, [])

  useEffect(() => { invalidate() }, [invalidate, theme, color, size, width])
  useEffect(() => { invalidate() }, [invalidate, value, min, max])

  const setFraction = (f: number): void => {
    const { min: lo, max: hi, step: by } = propsRef.current
    const raw = lo + saturate(f) * (hi - lo)
    const next = Math.min(hi, Math.max(lo, Math.round(raw / by) * by))
    if (next !== valueRef.current) outsideRef.current(next)
    invalidate()
  }

  const localX = (event: ReactPointerEvent<HTMLDivElement>): number =>
    event.clientX - event.currentTarget.getBoundingClientRect().left

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (disabled || event.button !== 0 || dragRef.current !== null) return
    const track = event.currentTarget
    track.setPointerCapture(event.pointerId)
    const s = simRef.current
    s.pressed = true
    invalidate()
    const x = localX(event)
    const { x: gx, hx } = glassCenter()
    let start = clampFraction(valueRef.current)
    if (Math.abs(x / unit - gx) > hx + 8) {
      start = x / Math.max(layoutRef.current.areaW, 1)
      setFraction(start)
    }
    dragRef.current = {
      id: event.pointerId,
      startX: x,
      startFraction: start,
      before: valueRef.current,
      moved: false,
    }
    event.preventDefault()
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current
    if (drag === null || event.pointerId !== drag.id) return
    const dx = localX(event) - drag.startX
    if (Math.abs(dx) > 3) drag.moved = true
    setFraction(drag.startFraction + dx / Math.max(layoutRef.current.areaW, 1))
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current
    if (drag !== null && event.pointerId !== drag.id) return
    if (drag !== null && event.type === 'pointercancel' && !drag.moved) {
      outsideRef.current(drag.before)
    }
    dragRef.current = null
    simRef.current.pressed = false
    invalidate()
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (disabled) return
    const { min: lo, max: hi, step: by } = propsRef.current
    let next: number | null = null
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = value - by
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = value + by
    else if (event.key === 'PageDown') next = value - by * 10
    else if (event.key === 'PageUp') next = value + by * 10
    else if (event.key === 'Home') next = lo
    else if (event.key === 'End') next = hi
    if (next === null) return
    event.preventDefault()
    const snapped = Math.min(hi, Math.max(lo, Math.round(next / by) * by))
    if (snapped !== value) outsideRef.current(snapped)
  }

  const readout = formatValue !== undefined ? formatValue(value) : String(Math.round(value))

  return (
    <div className={[css.slider, className].filter(Boolean).join(' ')} data-theme={theme}>
      {label !== undefined || showValue ? (
        <div className={css.sliderHead}>
          <label htmlFor={id}>{label}</label>
          {showValue ? <span className={css.sliderValue}>{readout}</span> : null}
        </div>
      ) : null}      <div
        id={id}
        ref={trackRef}
        className={css.sliderTrack}
        style={{ height: areaH }}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel ?? label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-disabled={disabled || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {ready ? null : (
          <span className={css.sliderFallback} aria-hidden="true">
            <span className={css.sliderFallbackFill} style={{ width: `${fraction * 100}%` }} />
            <span className={css.sliderFallbackKnob} style={{ left: `${fraction * 100}%` }} />
          </span>
        )}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={css.sliderCanvas}
          style={{
            left: -MARGIN.x * unit,
            top: areaH / 2 - MARGIN.top * unit,
            width: Math.max(width, 1) + MARGIN.x * 2 * unit,
            height: (MARGIN.top + MARGIN.bottom) * unit,
          }}
        />
      </div>
    </div>
  )
}
