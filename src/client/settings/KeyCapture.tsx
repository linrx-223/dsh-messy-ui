/**
 * KeyCapture: a recorder button — click, press the combination, done. Uses
 * the same pure parser as the shortcut listener, so a recorded spec always
 * round-trips. Esc cancels; Tab keeps focus traversal; modifier-only presses
 * are ignored.
 */
import { useEffect, useRef, useState } from 'react'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import { specFromEvent } from '../shortcuts.ts'
import css from './ShortcutsSection.module.css'

/** Props for one recorder row. */
export interface KeyCaptureProps {
  /** The current combo spec ('' = unbound). */
  value: string
  /** Called with a freshly recorded combo spec. */
  onChange: (spec: string) => void
  /** Section translator. */
  t: TranslateNS<'ui-custom.shortcuts'>
  /** Whether the document accepts writes. */
  disabled?: boolean
  /** Optional id for label association. */
  id?: string
}

/** Modifier keys never form a combo on their own (the real key comes next). */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'])

/**
 * Render the recorder button.
 * @param props - recorder props.
 * @returns the button element.
 */
export function KeyCapture({ value, onChange, t, disabled, id }: KeyCaptureProps) {
  const [recording, setRecording] = useState(false)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (!recording) return
    const onKeyDown = (event: KeyboardEvent): void => {
      // Tab must keep moving focus — swallowing it would trap keyboard users
      // inside the recorder. Escape cancels the recording.
      if (event.key === 'Tab') return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setRecording(false)
        return
      }
      if (MODIFIER_KEYS.has(event.key)) return
      event.preventDefault()
      event.stopPropagation()
      const spec = specFromEvent(event)
      if (spec !== null) {
        onChangeRef.current(spec)
        setRecording(false)
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [recording])

  return (
    <>
      <button
        type="button"
        id={id}
        className={recording ? `${css.capture} ${css.captureRecording}` : css.capture}
        disabled={disabled}
        aria-label={t('record')}
        aria-pressed={recording}
        onClick={() => setRecording(true)}
      >
        {recording ? t('comboHint') : (value === '' ? t('comboHint') : value)}
      </button>
      <span className={css.srOnly} role="status">
        {recording ? t('recording') : ''}
      </span>
    </>
  )
}
