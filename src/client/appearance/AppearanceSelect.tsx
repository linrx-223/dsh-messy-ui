/** Appearance-page selector: the native `<select>` replaced by the shared
 * reference GlassSelect — a glass trigger pill that expands its own glass
 * option list (no native OS popup, no host Menu chrome). */
import { GlassSelect } from '../controls/glass/GlassPrimitives.tsx'
import css from './AppearanceSection.module.css'

/** One selectable row. */
export interface AppearanceSelectOption {
  id: string
  label: string
}

/** Props for one appearance selector. */
export interface AppearanceSelectProps {
  /** Accessible name (the row's visible label). */
  label: string
  /** Field id so the row's `<label for>` keeps naming the trigger. */
  id?: string
  /** Current value; an id outside `options` renders a blank label like `<select>`. */
  value: string
  options: readonly AppearanceSelectOption[]
  disabled?: boolean
  onSelect: (id: string) => void
}

/**
 * Render one selector: the glass trigger + its glass option list.
 * @param props - label, field id, current value, options and the selection callback.
 * @returns the selector.
 */
export function AppearanceSelect({ label, id, value, options, disabled = false, onSelect }: AppearanceSelectProps) {
  return (
    <GlassSelect
      id={id}
      label={label}
      value={value}
      options={options}
      disabled={disabled}
      onChange={onSelect}
      className={css.selectWide}
    />
  )
}
