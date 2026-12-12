/**
 * Settings-page dropdown in the Fluent v9 shape used by UI Moments: a 32px
 * field with a chevron that rotates on open, and a host Menu list whose rows
 * carry a trailing check (single) or a leading checkbox (multiple). The host
 * Menu still owns placement, outside-dismiss and Escape, so the liquid-glass
 * menu surface keeps working.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { IconChevronDownOutlineRegular, Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './Dropdown.module.css'

/** One selectable row. */
export interface DshDropdownOption {
  /** Stable id written back through the callback. */
  id: string
  /** Visible row / trigger label. */
  label: string
  /** Optional leading glyph (single-select rows). */
  icon?: ReactNode
}

/** Props for one dropdown. */
export interface DshDropdownProps {
  /** Accessible name for the trigger. */
  label: string
  /** Current value (single-select). */
  value?: string
  /** Current values (multiple). */
  values?: readonly string[]
  /** Allow several rows to stay selected; the list stays open. */
  multiple?: boolean
  options: readonly DshDropdownOption[]
  /** Single-select callback (ignored when `multiple`). */
  onChange?: (id: string) => void
  /** Multi-select callback (ignored without `multiple`). */
  onToggle?: (id: string) => void
  /** Shown when nothing is selected. */
  placeholder?: string
  disabled?: boolean
  /** Id for the trigger (keeps a `<label for>` working). */
  id?: string
  /** Which edge the card aligns to. */
  align?: 'start' | 'end'
  /** `sm` matches the marketplace toolbar's 28px controls. */
  size?: 'md' | 'sm'
  className?: string
}

/** Trigger text for the current selection. */
function displayText(
  options: readonly DshDropdownOption[],
  value: string | undefined,
  values: readonly string[] | undefined,
  multiple: boolean,
  placeholder: string,
): string {
  if (!multiple) return options.find(option => option.id === value)?.label ?? placeholder
  const labels = options.filter(option => values?.includes(option.id) === true).map(option => option.label)
  return labels.length === 0 ? placeholder : labels.join(' · ')
}

/** Fluent-style checked box shown as the leading glyph in multi-select rows. */
function CheckBox({ on }: { on: boolean }) {
  return (
    <span className={on ? `${css.box} ${css.boxOn}` : css.box} aria-hidden="true">
      <svg viewBox="0 0 12 12"><path d="M2 6.2 4.6 8.8 10 3.4" /></svg>
    </span>
  )
}

/**
 * Render one dropdown.
 * @param props - current value(s), options and selection callbacks.
 * @returns the trigger wired to the host menu.
 */
export function DshDropdown({
  label, value, values, multiple = false, options, onChange, onToggle,
  placeholder = '', disabled = false, id, align = 'end', size = 'md', className,
}: DshDropdownProps) {
  const [open, setOpen] = useState(false)
  const text = displayText(options, value, values, multiple, placeholder)

  /* Portaled menus are placed once in viewport coordinates; close on any
     scroll that is not the menu's own list so the card never drifts away. */
  useEffect(() => {
    if (!open) return undefined
    const onScroll = (event: Event): void => {
      const target = event.target
      if (target instanceof Element && target.closest('[role=menu]') !== null) return
      setOpen(false)
    }
    window.addEventListener('scroll', onScroll, true)
    return () => { window.removeEventListener('scroll', onScroll, true) }
  }, [open])

  const items = options.map((option) => {
    if (!multiple) return { id: option.id, label: option.label, icon: option.icon }
    const on = values?.includes(option.id) === true
    return {
      id: option.id,
      icon: <CheckBox on={on} />,
      label: <span className={on ? `${css.option} ${css.optionOn}` : css.option}>{option.label}</span>,
    }
  })

  return (
    <Menu
      open={open}
      onClose={() => { setOpen(false) }}
      items={items}
      selectedId={multiple ? undefined : value}
      onSelect={(next) => {
        if (multiple) {
          onToggle?.(next)
          return
        }
        setOpen(false)
        // Re-picking the current row must not dirty the draft.
        if (next !== value) onChange?.(next)
      }}
      align={align}
      portal
      dense={size === 'md'}
      compact={size === 'sm'}
      className={[css.anchor, className].filter((name): name is string => name !== undefined && name !== '').join(' ')}
      anchor={(
        <button
          type="button"
          id={id}
          className={[css.trigger, size === 'sm' ? css.small : '', open ? css.open : '']
            .filter((name): name is string => name !== '').join(' ')}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          title={text}
          disabled={disabled}
          onClick={() => { setOpen(current => !current) }}
        >
          <span className={text === '' ? `${css.text} ${css.placeholder}` : css.text}>{text || '\u00a0'}</span>
          <IconChevronDownOutlineRegular className={css.chevron} />
        </button>
      )}
    />
  )
}
