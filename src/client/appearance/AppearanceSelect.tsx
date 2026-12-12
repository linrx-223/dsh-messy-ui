/** Appearance-page selector: the native `<select>` replaced by a trigger pill
 * that opens the host Menu. The native popup list is drawn by the OS (it took
 * the raw Windows highlight in the screenshot), so no stylesheet could give
 * it the material; the host Menu is a real `role=menu` card, which is exactly
 * the surface the liquid-glass module already styles. */
import { useEffect, useState } from 'react'
import { IconChevronDownOutlineRegular, Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './AppearanceSection.module.css'

/** One selectable row. */
export interface AppearanceSelectOption {
  id: string
  label: string
}

/** Props for one appearance selector. */
export interface AppearanceSelectProps {
  /** Field id so the row's `<label for>` keeps naming the control. */
  id?: string
  /** Current value; an id outside `options` renders a blank label like `<select>`. */
  value: string
  options: readonly AppearanceSelectOption[]
  disabled?: boolean
  onSelect: (id: string) => void
}

/**
 * Render one selector: a glass trigger + the portaled host menu.
 * @param props - field id, current value, options and the selection callback.
 * @returns the trigger wired to its dropdown.
 */
export function AppearanceSelect({ id, value, options, disabled = false, onSelect }: AppearanceSelectProps) {
  const [open, setOpen] = useState(false)
  const selected = options.find(option => option.id === value)

  /* The portaled menu is placed once, in viewport coordinates; the settings
     pane scrolls underneath it, so the list used to drift away from its
     trigger and end up on top of other rows. Close on any scroll that is not
     the menu's own list (a <select> behaves the same way). */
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

  return (
    <Menu
      open={open}
      onClose={() => { setOpen(false) }}
      items={options}
      selectedId={value}
      align="start"
      portal
      className={css.selectAnchor}
      onSelect={(next) => {
        setOpen(false)
        // Re-picking the current row must not dirty the draft (a <select>
        // fires no change event for it either).
        if (next !== value) onSelect(next)
      }}
      anchor={(
        <button
          type="button"
          id={id}
          className={open ? `${css.select} ${css.selectOpen}` : css.select}
          aria-haspopup="menu"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => { setOpen(current => !current) }}
        >
          <span className={css.selectLabel}>{selected?.label ?? ''}</span>
          <IconChevronDownOutlineRegular className={css.selectChevron} />
        </button>
      )}
    />
  )
}
