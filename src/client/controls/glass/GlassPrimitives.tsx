/**
 * CSS-side members of the reference glass kit (LiquidGlass-Vue, MIT): the
 * tinted-glass button, segmented control, input, card, badge, accordion and
 * toast. The canvas controls (switch / checkbox / slider) live in their own
 * files; these share the site's tint, rim and spring motion without a lens.
 */
import {
  forwardRef, useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode,
} from 'react'
import css from './GlassControls.module.css'

/* ── Button ─────────────────────────────────────────────────────────────── */

export type GlassButtonVariant = 'default' | 'primary' | 'quiet' | 'ghost' | 'danger'

export interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant
  size?: 'sm' | 'md'
  /** Square 32/28px trigger with only an icon. */
  iconOnly?: boolean
}

/**
 * Render one tinted-glass button.
 * @param props - variant, size, icon-only flag and native button props.
 * @returns the button.
 */
export function GlassButton({
  variant = 'default', size = 'md', iconOnly = false, className, type = 'button', ...rest
}: GlassButtonProps) {
  const classes = [
    css.glassButton,
    variant !== 'default' ? css[variant] : '',
    size === 'sm' ? css.small : '',
    iconOnly ? css.iconOnly : '',
    className ?? '',
  ].filter(Boolean).join(' ')
  return <button type={type} className={classes} {...rest} />
}

/* ── Segmented control ──────────────────────────────────────────────────── */

export interface GlassSegmentOption<T extends string> {
  value: T
  label: ReactNode
  disabled?: boolean
}

export interface GlassSegmentedProps<T extends string> {
  options: readonly GlassSegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
  /** Id per item (keeps a `aria-labelledby` panel working). */
  idOf?: (value: T) => string
  /** Panel the tabs control. */
  panelId?: string
}

/**
 * Render a segmented control with a sliding glass highlight.
 * @param props - options, current value and callback.
 * @returns the segmented control.
 */
export function GlassSegmented<T extends string>({
  options, value, onChange, label, className, idOf, panelId,
}: GlassSegmentedProps<T>) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [glider, setGlider] = useState<{ left: number; width: number } | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (wrap === null) return undefined
    const measure = (): void => {
      const active = wrap.querySelector<HTMLButtonElement>('[data-on="1"]')
      if (active === null) {
        setGlider(null)
        return
      }
      setGlider({ left: active.offsetLeft, width: active.offsetWidth })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(wrap)
    return () => { observer.disconnect() }
  }, [value, options.length])

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    const index = options.findIndex(option => option.value === value)
    if (index < 0) return
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % options.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = options.length - 1
    if (next === null) return
    const option = options[next]
    if (option.disabled === true) return
    event.preventDefault()
    onChange(option.value)
    wrapRef.current?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(option.value)}"]`)?.focus()
  }

  return (
    <div
      ref={wrapRef}
      className={[css.segment, className].filter(Boolean).join(' ')}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {glider !== null ? (
        <span className={css.segmentGlider} style={{ left: glider.left, width: glider.width }} aria-hidden="true" />
      ) : null}
      {options.map(option => (
        <button
          key={option.value}
          id={idOf?.(option.value)}
          type="button"
          role="tab"
          aria-selected={option.value === value}
          aria-controls={panelId}
          tabIndex={option.value === value ? 0 : -1}
          data-on={option.value === value ? '1' : '0'}
          data-value={option.value}
          disabled={option.disabled}
          className={option.value === value ? `${css.segmentItem} ${css.segmentItemOn}` : css.segmentItem}
          onClick={() => { if (option.value !== value) onChange(option.value) }}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/* ── Input ──────────────────────────────────────────────────────────────── */

export type GlassInputProps = InputHTMLAttributes<HTMLInputElement>

/** A glass text field (the site's GlassInput surface). */
export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(function GlassInput(
  { className, ...rest }, ref,
) {
  return <input ref={ref} className={[css.glassInput, className].filter(Boolean).join(' ')} {...rest} />
})

/* ── Card / badge ───────────────────────────────────────────────────────── */

export interface GlassCardProps {
  children: ReactNode
  className?: string
}

/** A translucent glass card surface. */
export function GlassCard({ children, className }: GlassCardProps) {
  return <div className={[css.glassCard, className].filter(Boolean).join(' ')}>{children}</div>
}

export interface GlassBadgeProps {
  children: ReactNode
  accent?: boolean
  className?: string
}

/** A small glass pill (tags such as 当前 / 预览 / 新功能). */
export function GlassBadge({ children, accent = false, className }: GlassBadgeProps) {
  return (
    <span className={[css.glassBadge, accent ? css.badgeAccent : '', className].filter(Boolean).join(' ')}>
      {children}
    </span>
  )
}

/* ── Accordion ──────────────────────────────────────────────────────────── */

export interface GlassAccordionProps {
  title: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  /** Optional trailing pill (e.g. a status). */
  badge?: ReactNode
  className?: string
}

/**
 * Render a collapsible glass card.
 * @param props - title, body, initial state and optional badge.
 * @returns the accordion.
 */
export function GlassAccordion({ title, children, defaultOpen = true, badge, className }: GlassAccordionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <div className={[css.glassCard, css.accordion, open ? css.accordionOpen : '', className].filter(Boolean).join(' ')}>
      <button
        type="button"
        className={css.accordionHead}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => { setOpen(current => !current) }}
      >
        <span>{title}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {badge}
          <svg className={css.accordionChevron} width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <div className={css.accordionBody} id={id} aria-hidden={!open}>
        <div className={css.accordionInner}>
          <div className={css.accordionContent}>{children}</div>
        </div>
      </div>
    </div>
  )
}

/* ── Toast ──────────────────────────────────────────────────────────────── */

let toastHost: HTMLDivElement | null = null

/** Append one glass toast to the shell (used for copy / save feedback). */
export function showToast(message: string, options: { error?: boolean; duration?: number } = {}): void {
  if (typeof document === 'undefined') return
  if (toastHost === null || !toastHost.isConnected) {
    toastHost = document.createElement('div')
    toastHost.className = css.toaster
    toastHost.setAttribute('aria-live', 'polite')
    document.body.appendChild(toastHost)
  }
  const item = document.createElement('div')
  item.className = options.error === true ? `${css.toast} ${css.toastError}` : css.toast
  item.textContent = message
  toastHost.appendChild(item)
  const remove = (): void => {
    item.style.opacity = '0'
    item.style.transition = 'opacity .18s ease'
    window.setTimeout(() => { item.remove() }, 180)
  }
  window.setTimeout(remove, options.duration ?? 2400)
}
