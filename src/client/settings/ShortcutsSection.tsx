/** The "快捷键" settings section: six recordable bindings, the default
 * workspace for the new-conversation shortcut, one-to-one model shortcuts,
 * and the save/reset footer. */

import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { ShortcutAction } from '../shortcuts.ts'
import type { ShortcutsKey } from '../locales.ts'
import type { ShortcutsSettingsInjected } from './contract.ts'
import { KeyCapture } from './KeyCapture.tsx'
import { DshDropdown } from '../controls/Dropdown.tsx'
import { GlassButton } from '../controls/glass/GlassPrimitives.tsx'
import css from './ShortcutsSection.module.css'

/** Props the renderer binds for the section. */
export type ShortcutsSectionProps =
  PropsRuntime<'settings.section'>
  & PropsLocale<'ui-custom.shortcuts'>
  & InjectFace<ShortcutsSettingsInjected>

/** The rows, in display order. */
const ROWS: readonly { field: ShortcutAction; label: ShortcutsKey }[] = [
  { field: 'newConversation', label: 'newConversation' },
  { field: 'switchModel', label: 'switchModel' },
  { field: 'cycleThinking', label: 'cycleThinking' },
  { field: 'sendMessage', label: 'sendMessage' },
  { field: 'newline', label: 'newline' },
  { field: 'usagePanel', label: 'usagePanel' },
]

/**
 * Render the shortcuts section content.
 * @param props - composed slot props + injected controller face.
 */
export function ShortcutsSection({
  t, useShortcuts, useWorkspaces, useModels, setDraft, save, resetField,
  setDefaultWorkspace, addModelShortcut, removeModelShortcut,
  setModelShortcutCombo, setModelShortcutTarget, usageAvailable,
}: ShortcutsSectionProps) {
  const state = useShortcuts((value) => value)
  const workspaces = useWorkspaces((value) => value)
  const models = useModels((value) => value)
  const editable = state.writable && !state.saving
  const items = workspaces?.items ?? []
  // Cross-feature gate: the usage-panel binding only makes sense (and only
  // dispatches) when the usage feature is mounted too.
  const rows = ROWS.filter((row) => row.field !== 'usagePanel' || usageAvailable)

  return (
    <div className={css.section}>
      <h2 className={css.heading}>{t('title')}</h2>
      <p className={css.intro}>{t('intro')}</p>
      {state.status === 'loading' ? (
        <div className={css.skeleton} aria-busy="true" aria-label={t('loading')}>
          <span className={css.skeletonRow} />
          <span className={css.skeletonRow} />
          <span className={css.skeletonRow} />
        </div>
      ) : state.status === 'unavailable' ? (
        <div className={css.unavailable}>
          <p>{t('unavailable')}</p>
          <p className={css.unavailableHint}>{t('unavailableHint')}</p>
        </div>
      ) : (
        <div className={css.rows}>
          {state.error !== null ? <p className={css.writeError} role="alert">{t('saveFailed')}</p> : null}
          {rows.map((row) => (
            <div key={row.field} className={css.row}>
              <label className={css.label} htmlFor={`shortcut-${row.field}`}>{t(row.label)}</label>
              <KeyCapture
                id={`shortcut-${row.field}`}
                value={state.draft[row.field]}
                onChange={(spec) => setDraft(row.field, spec)}
                t={t}
                disabled={!editable}
              />
              <GlassButton
                size="sm"
                variant="ghost"
                disabled={!editable}
                onClick={() => resetField(row.field)}
              >
                {t('reset')}
              </GlassButton>
            </div>
          ))}

          {/* Default workspace: where the new-conversation shortcut opens. */}
          <div className={css.row}>
            <label className={css.label} htmlFor="default-workspace">{t('defaultWorkspaceTitle')}</label>
            <DshDropdown
              id="default-workspace"
              label={t('defaultWorkspaceTitle')}
              value={state.draft.defaultWorkspace}
              options={[
                { id: '', label: t('defaultWorkspaceNone') },
                ...items.map(workspace => ({ id: workspace.workspaceId, label: workspace.title })),
              ]}
              disabled={!editable}
              onChange={setDefaultWorkspace}
            />
          </div>
          <p className={css.rowDesc}>{t('defaultWorkspaceDesc')}</p>

          {/* One-to-one model shortcuts: combo → a specific model. */}
          <div className={css.modelBlock}>
            <div className={css.modelTitle}>{t('modelShortcutTitle')}</div>
            <p className={css.modelDesc}>{t('modelShortcutDesc')}</p>
            {state.draft.modelShortcuts.length === 0 ? (
              <p className={css.modelEmpty}>{t('modelShortcutEmpty')}</p>
            ) : (
              <div className={css.modelList}>
                {state.draft.modelShortcuts.map((entry, index) => {
                  return (
                    <div className={css.modelRow} key={index}>
                      <KeyCapture
                        id={`model-shortcut-${index}`}
                        value={entry.combo}
                        onChange={(spec) => setModelShortcutCombo(index, spec)}
                        t={t}
                        disabled={!editable}
                      />
                      <DshDropdown
                        label={t('modelShortcutPickTarget')}
                        value={entry.provider === '' || entry.model === '' ? '' : `${entry.provider}:${entry.model}`}
                        placeholder={t('modelShortcutPickTarget')}
                        options={models.options.map(option => ({
                          id: `${option.provider}:${option.model}`,
                          label: option.label,
                        }))}
                        disabled={!state.writable || models.options.length === 0}
                        onChange={(id) => {
                          const separator = id.indexOf(':')
                          if (separator > 0) {
                            setModelShortcutTarget(index, id.slice(0, separator), id.slice(separator + 1))
                          }
                        }}
                      />
                      <GlassButton
                        size="sm"
                        variant="ghost"
                        iconOnly
                        aria-label={t('modelShortcutRemove')}
                        disabled={!editable}
                        onClick={() => removeModelShortcut(index)}
                      >
                        ✕
                      </GlassButton>
                    </div>
                  )
                })}
              </div>
            )}
            {models.status === 'error' && <p className={css.modelDesc}>{t('modelCatalogUnavailable')}</p>}
            {models.status === 'ready' && models.options.length === 0 && <p className={css.modelDesc}>{t('modelCatalogEmpty')}</p>}
            <GlassButton
              size="sm"
              variant="quiet"
              disabled={!editable}
              onClick={addModelShortcut}
            >
              {t('modelShortcutAdd')}
            </GlassButton>
          </div>
        </div>
      )}
      <div className={css.footer}>
        {state.dirty ? <span className={css.dirty}>{t('dirty')}</span> : null}
        <GlassButton
          variant="primary"
          size="sm"
          disabled={!state.dirty || !editable}
          onClick={save}
        >
          {state.saving ? t('saving') : t('save')}
        </GlassButton>
      </div>
    </div>
  )
}
