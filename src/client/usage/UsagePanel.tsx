/** App-usage panel: model filter, time-range tabs, KPI cards, a bar trend, and top sessions. */

import { useId, useState } from 'react'
import type { SnapshotSelectorHook, TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type { SessionListState } from '@deepseek-ai/dsh-client-runtime/client'
import { DshDropdown } from '../controls/Dropdown.tsx'
import { GlassSegmented } from '../controls/glass/GlassPrimitives.tsx'
import {
  USAGE_RANGES, aggregateUsage, decodeUsageRow, formatDuration, formatTokens,
  rangeStartMs, usageByBucket, usageModelKeys, usageOfRow, usageTokens, type UsageRange,
} from '../usage.ts'
import css from './UsagePanel.module.css'

/** Props shared by the settings section and the overlay panel. */
export interface UsagePanelProps {
  /** Bound hook over the sessions list (rendered by the renderer). */
  useSessions: SnapshotSelectorHook<SessionListState>
  /** Bound translator for the usage namespace. */
  t: TranslateNS<'ui-custom.usage'>
}

/** Locale-aware percent formatter (12.3%). */
const PERCENT = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 })

function bucketLabel(start: number, range: UsageRange): string {
  const date = new Date(start)
  if (range === 'year') return date.toLocaleDateString(undefined, { month: 'short' })
  if (range === 'month') return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return date.toLocaleDateString(undefined, { weekday: 'short' })
}

/** Display label for a `provider:model` key. */
const modelLabel = (modelKey: string): string => modelKey.replace(':', ' / ')

/**
 * Render the usage panel content.
 * @param props - sessions hook + translator.
 * @returns the panel element tree.
 */
export function UsagePanel({ useSessions, t }: UsagePanelProps) {
  const list = useSessions((value) => value)
  const [range, setRange] = useState<UsageRange>('week')
  const [modelKey, setModelKey] = useState<string | null>(null)
  const tabsId = useId()
  const panelId = `${tabsId}-panel`
  const tabId = (id: UsageRange): string => `${tabsId}-${id}`
  const now = Date.now()

  // Three states: loading skeleton / decode error / data (empty handled below).
  if (list.phase === 'pending') {
    return (
      <div className={css.skeleton} aria-busy="true" aria-label={t('loading')}>
        <span className={css.skeletonRow} />
        <span className={css.skeletonRow} />
        <span className={css.skeletonRow} />
      </div>
    )
  }

  let modelKeys: string[]
  let activeModel: string | null
  let total: ReturnType<typeof aggregateUsage>
  let buckets: ReturnType<typeof usageByBucket>
  let top: { id: string; title: string; updatedAt: number; tokens: number }[]
  try {
    const summaries = Object.entries(list.byId)
    const rows = summaries.map(([, summary]) =>
      decodeUsageRow(summary.updatedAt, summary.projectionValues))
    modelKeys = usageModelKeys(rows)
    // A selected model that no longer has data in the window resets to 全部.
    activeModel = modelKey !== null && modelKeys.includes(modelKey) ? modelKey : null
    total = aggregateUsage(rows, range, now, activeModel)
    buckets = usageByBucket(rows, range, now, activeModel)
    const cutoff = rangeStartMs(range, now)
    top = summaries
      .map(([id, summary]) => {
        const row = decodeUsageRow(summary.updatedAt, summary.projectionValues)
        const usage = usageOfRow(row, activeModel)
        return {
          id,
          title: summary.displayTitle,
          updatedAt: summary.updatedAt,
          tokens: usage === null ? 0 : usageTokens(usage),
          // A session that never used the selected model does not rank for it.
          missing: activeModel !== null && usage === null,
        }
      })
      .filter((entry) => !entry.missing && entry.updatedAt >= cutoff)
      .sort((a, b) => b.tokens - a.tokens)
      .slice(0, 5)
  } catch {
    return <p className={css.empty} role="alert">{t('error')}</p>
  }

  const maxTokens = Math.max(1, ...buckets.map((bucket) => bucket.tokens))
  const hitTokens = total.cacheReadTokens + total.inputTokens
  const hitRate = hitTokens === 0 ? 0 : total.cacheReadTokens / hitTokens

  return (
    <div className={css.section}>
      <div className={css.toolbar}>
        <GlassSegmented
          options={USAGE_RANGES.map(id => ({ value: id, label: t(`range.${id}`) }))}
          value={range}
          onChange={setRange}
          label={t('rangeAria')}
          idOf={tabId}
          panelId={panelId}
        />
        {modelKeys.length > 0 && (
          <DshDropdown
            label={t('model.all')}
            value={activeModel ?? ''}
            options={[
              { id: '', label: t('model.all') },
              ...modelKeys.map(key => ({ id: key, label: modelLabel(key) })),
            ]}
            onChange={(id) => { setModelKey(id === '' ? null : id) }}
          />
        )}
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={tabId(range)}>
        {total.sessions === 0 && total.inputTokens === 0 && total.outputTokens === 0 ? (
          <p className={css.empty}>{t('empty')}</p>
        ) : (
          <>
            <div className={css.kpis}>
              <div className={css.kpi}>
                <span className={css.kpiLabel}>{t('kpi.total')}</span>
                <span className={css.kpiValue}>{formatTokens(total.inputTokens + total.outputTokens + total.cacheReadTokens + total.cacheWriteTokens)}</span>
              </div>
              <div className={css.kpi}>
                <span className={css.kpiLabel}>{t('kpi.input')}</span>
                <span className={css.kpiValue}>{formatTokens(total.inputTokens)}</span>
                <span className={css.kpiSub}>{formatTokens(total.cacheWriteTokens)} {t('kpi.write')}</span>
              </div>
              <div className={css.kpi}>
                <span className={css.kpiLabel}>{t('kpi.output')}</span>
                <span className={css.kpiValue}>{formatTokens(total.outputTokens)}</span>
              </div>
              <div className={css.kpi}>
                <span className={css.kpiLabel}>{t('kpi.cache')}</span>
                <span className={css.kpiValue}>{formatTokens(total.cacheReadTokens)}</span>
                <span className={css.kpiSub}>{t('kpi.cacheRate')} {PERCENT.format(hitRate)}</span>
              </div>
              <div className={css.kpi}>
                <span className={css.kpiLabel}>{t('kpi.time')}</span>
                <span className={css.kpiValue}>{formatDuration(total.llmMs)}</span>
                <span className={css.kpiSub}>{formatDuration(total.toolMs)} {t('kpi.tool')}</span>
              </div>
              <div className={css.kpi}>
                <span className={css.kpiLabel}>{t('kpi.sessions')}</span>
                <span className={css.kpiValue}>{total.sessions}</span>
                <span className={css.kpiSub}>{t('kpi.steps')} {total.steps}</span>
              </div>
            </div>

            <div className={css.breakdown}>
              <span className={css.breakdownLabel}>{t('breakdown')}</span>
              <div className={css.bars}>
                {buckets.map((bucket) => (
                  <div key={bucket.start} className={css.barWrap}>
                    <div
                      className={css.bar}
                      role="img"
                      aria-label={`${bucketLabel(bucket.start, range)}: ${formatTokens(bucket.tokens)}`}
                      title={formatTokens(bucket.tokens)}
                      style={{ height: `${Math.max(2, Math.round((bucket.tokens / maxTokens) * 100))}%` }}
                    />
                    <span className={css.barLabel}>{bucketLabel(bucket.start, range)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={css.top}>
              <span className={css.breakdownLabel}>{t('topSessions')}</span>
              {top.length === 0
                ? <p className={css.empty}>{t('topEmpty')}</p>
                : top.map((entry, index) => (
                  <div key={entry.id} className={css.topRow}>
                    <span className={css.topRank}>{index + 1}</span>
                    <span className={css.topTitle}>{entry.title}</span>
                    <span className={css.topTokens}>{formatTokens(entry.tokens)}</span>
                  </div>
                ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
