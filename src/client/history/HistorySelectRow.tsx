/** Shared General-settings selector row: the two history rows (position /
 * count) render through this one component, the shared SettingsRow shell and
 * one dropdown. */
import { SettingsRow } from '../settings/SettingsRow.tsx'
import { DshDropdown } from '../controls/Dropdown.tsx'

/** One selectable option. */
export interface HistorySelectOption {
  id: string
  label: string
}

/** Props for one history selector row. */
export interface HistorySelectRowProps {
  title: string
  desc: string
  options: readonly HistorySelectOption[]
  /** Current value (may be a value outside the preset list). */
  value: string
  /** Label shown when `value` has no matching option (non-preset config). */
  fallbackLabel: string
  onSelect: (id: string) => void
}

/**
 * Render one history selector row.
 * @param props - row copy + options + selection.
 * @returns the row element.
 */
export function HistorySelectRow({ title, desc, options, value, fallbackLabel, onSelect }: HistorySelectRowProps) {
  return (
    <SettingsRow title={title} desc={desc}>
      <DshDropdown
        label={title}
        value={value}
        placeholder={fallbackLabel}
        options={options}
        onChange={onSelect}
      />
    </SettingsRow>
  )
}
