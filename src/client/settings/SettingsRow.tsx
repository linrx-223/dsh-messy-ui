/** Shared General-settings row shell: title + description on the left, one
 * control on the right. Used by the history selectors and the markdown
 * toggle so all three share one rhythm instead of three near-copies. */
import type { ReactNode } from 'react'
import css from './SettingsRow.module.css'

/** One row's props. */
export interface SettingsRowProps {
  /** Row title. */
  title: ReactNode
  /** Optional one-line description under the title. */
  desc?: ReactNode
  /** Right-hand control. */
  children: ReactNode
}

/**
 * Render one settings row.
 * @param props - row content.
 * @returns the row element.
 */
export function SettingsRow({ title, desc, children }: SettingsRowProps) {
  return (
    <div className={css.row}>
      <div className={css.rowText}>
        <div className={css.title}>{title}</div>
        {desc !== undefined ? <div className={css.desc}>{desc}</div> : null}
      </div>
      {children}
    </div>
  )
}
