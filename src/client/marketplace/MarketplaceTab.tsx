/** The 插件市场 tab: catalog cards with GitHub links and one-click install. */

import { useEffect, useState } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime, TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type { MarketplaceInjected } from './controller.ts'
import type { MarketplaceEntry } from './manifest.ts'
import { DshActionMenu } from '../controls/ActionMenu.tsx'
import { DshDropdown } from '../controls/Dropdown.tsx'
import { GlassBadge, GlassButton, GlassCard, showToast } from '../controls/glass/GlassPrimitives.tsx'
import css from './MarketplaceTab.module.css'

/** Props the renderer binds for the tab. */
export type MarketplaceTabProps =
  PropsRuntime<'settings.plugins.tab'>
  & PropsLocale<'ui-custom.marketplace'>
  & InjectFace<MarketplaceInjected>

/** Selectable discovery counts. */
const DISCOVER_LIMITS = [10, 20, 30, 50] as const

/**
 * Render the marketplace tab content.
 * @param props - composed slot props + injected controller face.
 * @returns the tab element tree.
 */
export function MarketplaceTab({ t, useMarketplace, install, refresh, setDiscoverSort, setDiscoverLimit }: MarketplaceTabProps) {
  const state = useMarketplace((value) => value)
  const translator = t
  const [flash, setFlash] = useState<string | null>(null)

  // Flash the "copied" badge for a couple of seconds.
  useEffect(() => {
    if (state.copiedId === null) return
    setFlash(state.copiedId)
    const timer = setTimeout(() => setFlash(null), 2500)
    return () => clearTimeout(timer)
  }, [state.copiedId])

  return (
    <div className={css.section}>
      <h2 className={css.heading}>{translator('title')}</h2>
      <p className={css.intro}>{translator('intro')}</p>
      <div className={css.toolbar}>
        <span className={css.source}>
          {translator('sourceLabel')}{translator(state.source === 'remote' ? 'source.remote' : 'source.bundled')}
          {state.discoveredTotal !== null && ` · ${translator('totalLabel')}${state.discoveredTotal}`}
        </span>
        <div className={css.toolbarRight}>
          <DshDropdown
            label={translator('sort')}
            value={state.sort}
            size="sm"
            options={[
              { id: 'stars', label: translator('sort.stars') },
              { id: 'date', label: translator('sort.date') },
            ]}
            onChange={(id) => {
              if (id === 'stars' || id === 'date') setDiscoverSort(id)
            }}
          />
          <DshDropdown
            label={translator('limit')}
            value={String(state.limit)}
            size="sm"
            options={DISCOVER_LIMITS.map(count => ({ id: String(count), label: translator('limitOption', { n: count }) }))}
            onChange={(id) => {
              const count = Number(id)
              if (Number.isFinite(count)) setDiscoverLimit(count)
            }}
          />
          <GlassButton size="sm" variant="quiet" onClick={refresh} disabled={state.refreshing}>
            {state.refreshing ? translator('refreshing') : translator('refresh')}
          </GlassButton>
        </div>
      </div>

      {state.error !== null && (
        <div className={css.error} role="alert">
          <p className={css.errorTitle}>{translator('error')}</p>
          <p className={css.errorHint}>{translator('errorHint')}</p>
          {state.error.attempts.length > 0 && (
            <ul className={css.errorList}>
              {state.error.attempts.map((attempt, index) => (
                <li key={`${attempt.url}-${index}`} className={css.errorItem}>
                  <span className={css.errorUrl}>{attempt.url}</span>
                  <span className={css.errorCode}>
                    {translator(
                      attempt.failure.code === 'network'
                        ? 'errorNetwork'
                        : attempt.failure.code === 'http'
                          ? 'errorHttp'
                          : 'errorInvalid',
                    )}
                    {attempt.failure.code === 'http' && 'status' in attempt.failure
                      ? ` (${attempt.failure.status})`
                      : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className={css.list}>
        {state.loading ? (
          <div className={css.skeleton} aria-busy="true" aria-label={translator('loading')}>
            <span className={css.skeletonRow} />
            <span className={css.skeletonRow} />
            <span className={css.skeletonRow} />
          </div>
        ) : state.entries.length === 0 ? (
          <p className={css.intro}>{translator('empty')}</p>
        ) : state.entries.map((entry) => (
          <MarketplaceCard
            key={entry.id}
            entry={entry}
            installed={state.installed.has(entry.package)}
            copied={flash === entry.id}
            copyFailed={state.copyFailedId === entry.id}
            t={translator}
            onInstall={install}
          />
        ))}
      </div>
    </div>
  )
}

/** Menu glyphs are inlined: the host's icon table varies between DSH builds,
 * and an undefined icon component would take the whole tab down (React #130). */
function LinkGlyph() {
  return (
    <svg className={css.menuGlyph} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6.2 9.8 9.8 6.2" />
      <path d="M7.1 4.4 8.7 2.8a2.5 2.5 0 0 1 3.5 3.5l-1.6 1.6" />
      <path d="M8.9 11.6 7.3 13.2a2.5 2.5 0 0 1-3.5-3.5l1.6-1.6" />
    </svg>
  )
}

function CopyGlyph() {
  return (
    <svg className={css.menuGlyph} viewBox="0 0 16 16" aria-hidden="true">
      <rect x="5.5" y="5.5" width="7" height="8" rx="1.5" />
      <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v6.5A1.5 1.5 0 0 0 4 12h1.5" />
    </svg>
  )
}

/** One marketplace card. */
function MarketplaceCard({
  entry, installed, copied, copyFailed, t, onInstall,
}: {
  entry: MarketplaceEntry
  installed: boolean
  copied: boolean
  copyFailed: boolean
  t: TranslateNS<'ui-custom.marketplace'>
  onInstall: (entry: MarketplaceEntry) => void
}) {
  const [menuFlash, setMenuFlash] = useState<'package' | 'failed' | null>(null)

  useEffect(() => {
    if (menuFlash === null) return undefined
    const timer = setTimeout(() => { setMenuFlash(null) }, 2200)
    return () => { clearTimeout(timer) }
  }, [menuFlash])

  return (
    <GlassCard className={css.card}>
      <div className={css.body}>
        <div className={css.nameRow}>
          <span className={css.name}>{entry.name}</span>
          {installed && <GlassBadge className={css.badge}>{t('installed')}</GlassBadge>}
        </div>
        <span className={css.pkg}>{entry.package}</span>
        <p className={css.description}>{entry.description}</p>
        {copied && <p className={`${css.hint} ${css.copied}`}>{t('copied')}</p>}
        {menuFlash !== null && (
          <p className={menuFlash === 'package' ? `${css.hint} ${css.copied}` : `${css.hint} ${css.copyFailed}`}>
            {menuFlash === 'package' ? t('copiedPackage') : t('copyPackageFailed')}
          </p>
        )}
        {copyFailed && (
          <div className={css.installFallback}>
            <p className={`${css.hint} ${css.copyFailed}`}>{t('copyFailed')}</p>
            <textarea
              className={css.installYaml}
              aria-label={t('installYaml')}
              readOnly
              rows={Math.min(8, entry.installYaml.split('\n').length + 1)}
              value={entry.installYaml}
              onFocus={(event) => event.currentTarget.select()}
            />
          </div>
        )}
        {!installed && <p className={css.hint}>{t('installHint')}</p>}
      </div>
      <div className={css.actions}>
        <GlassButton
          size="sm"
          variant={installed ? 'ghost' : 'primary'}
          disabled={installed}
          onClick={() => onInstall(entry)}
        >
          {copied ? t('copied') : installed ? t('installed') : t('install')}
        </GlassButton>
        <DshActionMenu
          label={t('more')}
          text={t('more')}
          items={[
            {
              id: 'github',
              label: t('openOnGitHub'),
              description: t('menu.githubDesc'),
              icon: <LinkGlyph />,
              disabled: entry.repoUrl === '',
            },
            {
              id: 'copyPackage',
              label: t('menu.copyPackage'),
              description: t('menu.copyPackageDesc'),
              icon: <CopyGlyph />,
            },
          ]}
          onSelect={(id) => {
            if (id === 'github') {
              if (entry.repoUrl !== '') window.open(entry.repoUrl, '_blank', 'noopener,noreferrer')
              return
            }
            if (id === 'copyPackage') {
              void navigator.clipboard.writeText(entry.package).then(
                () => { setMenuFlash('package'); showToast(t('copiedPackage')) },
                () => { setMenuFlash('failed'); showToast(t('copyPackageFailed'), { error: true }) },
              )
            }
          }}
        />
      </div>
    </GlassCard>
  )
}
