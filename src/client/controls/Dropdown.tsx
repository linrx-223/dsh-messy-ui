/**
 * Settings-page dropdown in the reference GlassSelect shape: the glass trigger
 * pill expands its own glass option list (the site's GlassSelect popup)
 * instead of the host Menu. Placement, outside press, scroll/resize dismissal,
 * Escape, arrow keys and multi-select checkboxes all live in GlassSelect, so
 * this module is just the host-facing props contract.
 */
import { GlassSelect, type GlassSelectOption } from './glass/GlassPrimitives.tsx'

/** One selectable row. */
export type DshDropdownOption = GlassSelectOption

/** Props for one dropdown. */
export interface DshDropdownProps {
  /** Accessible name for the trigger and the popup list. */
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
  /** Which edge the popup aligns to. */
  align?: 'start' | 'end'
  /** `sm` matches the marketplace toolbar's 28px controls. */
  size?: 'md' | 'sm'
  className?: string
}

/**
 * Render one dropdown.
 * @param props - current value(s), options and selection callbacks.
 * @returns the glass trigger wired to its glass option list.
 */
export function DshDropdown({
  label, value, values, multiple = false, options, onChange, onToggle,
  placeholder = '', disabled = false, id, align = 'end', size = 'md', className,
}: DshDropdownProps) {
  return (
    <GlassSelect
      label={label}
      value={value}
      values={values}
      multiple={multiple}
      options={options}
      onChange={onChange}
      onToggle={onToggle}
      placeholder={placeholder}
      disabled={disabled}
      id={id}
      align={align}
      size={size}
      className={className}
    />
  )
}
