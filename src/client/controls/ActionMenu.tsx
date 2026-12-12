/**
 * Action dropdown in the Astryx style shown by UI Moments: a small trigger
 * opens a card of action rows, each with a leading icon, a title and an
 * optional one-line description. Rows are rendered through the host Menu, so
 * placement, outside-dismiss, Escape and the menu material stay host-owned.
 */
import { useState, type ReactNode } from 'react'
import { Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './ActionMenu.module.css'

/** One row in an action menu. */
export interface DshActionItem {
  id: string
  label: string
  /** Secondary line explaining what the action does. */
  description?: string
  icon?: ReactNode
  /** Error-colored row (destructive actions). */
  danger?: boolean
  disabled?: boolean
}

/** Props for one action menu. */
export interface DshActionMenuProps {
  /** Accessible name for the trigger. */
  label: string
  items: readonly DshActionItem[]
  onSelect: (id: string) => void
  align?: 'start' | 'end'
  disabled?: boolean
  /** Optional visible trigger text; the default trigger is icon-only. */
  text?: string
  className?: string
}

/**
 * Render an action trigger + its host menu.
 * @param props - rows, selection callback and trigger styling.
 * @returns the trigger wired to the menu card.
 */
export function DshActionMenu({
  label, items, onSelect, align = 'end', disabled = false, text, className,
}: DshActionMenuProps) {
  const [open, setOpen] = useState(false)
  const labelNode = (item: DshActionItem): ReactNode => (
    <span className={css.action}>
      <span className={css.actionLabel}>{item.label}</span>
      {item.description !== undefined ? <span className={css.actionDesc}>{item.description}</span> : null}
    </span>
  )

  return (
    <Menu
      open={open}
      onClose={() => { setOpen(false) }}
      items={items.map(item => ({
        id: item.id,
        label: labelNode(item),
        icon: item.icon,
        danger: item.danger,
        disabled: item.disabled,
      }))}
      onSelect={(id) => {
        setOpen(false)
        onSelect(id)
      }}
      align={align}
      portal
      className={className}
      anchor={(
        <button
          type="button"
          className={text === undefined ? `${css.trigger} ${css.iconOnly}` : css.trigger}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          title={label}
          disabled={disabled}
          onClick={() => { setOpen(current => !current) }}
        >
          <span className={css.glyph} aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <circle cx="3" cy="8" r="1.4" />
              <circle cx="8" cy="8" r="1.4" />
              <circle cx="13" cy="8" r="1.4" />
            </svg>
          </span>
          {text !== undefined ? <span className={css.text}>{text}</span> : null}
        </button>
      )}
    />
  )
}
