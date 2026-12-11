/** Shared General-settings selector row: the two history rows (position /
 * count) render through this one component, the shared SettingsRow shell and
 * one selector style. */
import { useState } from 'react'
import { IconChevronDownOutlineRegular, Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import { SettingsRow } from '../settings/SettingsRow.tsx'
import css from '../settings/SettingsRow.module.css'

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
  const [open, setOpen] = useState(false)
  const selectedLabel = options.find(option => option.id === value)?.label ?? fallbackLabel

  return (
    <SettingsRow title={title} desc={desc}>
      <Menu
        open={open}
        onClose={() => { setOpen(false) }}
        items={options.map(option => ({ id: option.id, label: option.label }))}
        selectedId={value}
        onSelect={(id) => {
          setOpen(false)
          onSelect(id)
        }}
        align="end"
        portal
        anchor={(
          <button
            type="button"
            className={css.selector}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => { setOpen(current => !current) }}
          >
            {selectedLabel}
            <IconChevronDownOutlineRegular className={css.chevron} />
          </button>
        )}
      />
    </SettingsRow>
  )
}
