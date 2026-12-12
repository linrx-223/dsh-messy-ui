import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/** App-usage panel: model filter, time-range tabs, KPI cards, a bar trend, and top sessions. */
import { useId, useState } from 'react';
import { DshDropdown } from "../controls/Dropdown.js";
import { GlassSegmented } from "../controls/glass/GlassPrimitives.js";
import { USAGE_RANGES, aggregateUsage, decodeUsageRow, formatDuration, formatTokens, rangeStartMs, usageByBucket, usageModelKeys, usageOfRow, usageTokens, } from "../usage.js";
import css from './UsagePanel.module.css';
/** Locale-aware percent formatter (12.3%). */
const PERCENT = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 });
function bucketLabel(start, range) {
    const date = new Date(start);
    if (range === 'year')
        return date.toLocaleDateString(undefined, { month: 'short' });
    if (range === 'month')
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return date.toLocaleDateString(undefined, { weekday: 'short' });
}
/** Display label for a `provider:model` key. */
const modelLabel = (modelKey) => modelKey.replace(':', ' / ');
/**
 * Render the usage panel content.
 * @param props - sessions hook + translator.
 * @returns the panel element tree.
 */
export function UsagePanel({ useSessions, t }) {
    const list = useSessions((value) => value);
    const [range, setRange] = useState('week');
    const [modelKey, setModelKey] = useState(null);
    const tabsId = useId();
    const panelId = `${tabsId}-panel`;
    const tabId = (id) => `${tabsId}-${id}`;
    const now = Date.now();
    // Three states: loading skeleton / decode error / data (empty handled below).
    if (list.phase === 'pending') {
        return (_jsxs("div", { className: css.skeleton, "aria-busy": "true", "aria-label": t('loading'), children: [_jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow })] }));
    }
    let modelKeys;
    let activeModel;
    let total;
    let buckets;
    let top;
    try {
        const summaries = Object.entries(list.byId);
        const rows = summaries.map(([, summary]) => decodeUsageRow(summary.updatedAt, summary.projectionValues));
        modelKeys = usageModelKeys(rows);
        // A selected model that no longer has data in the window resets to 全部.
        activeModel = modelKey !== null && modelKeys.includes(modelKey) ? modelKey : null;
        total = aggregateUsage(rows, range, now, activeModel);
        buckets = usageByBucket(rows, range, now, activeModel);
        const cutoff = rangeStartMs(range, now);
        top = summaries
            .map(([id, summary]) => {
            const row = decodeUsageRow(summary.updatedAt, summary.projectionValues);
            const usage = usageOfRow(row, activeModel);
            return {
                id,
                title: summary.displayTitle,
                updatedAt: summary.updatedAt,
                tokens: usage === null ? 0 : usageTokens(usage),
                // A session that never used the selected model does not rank for it.
                missing: activeModel !== null && usage === null,
            };
        })
            .filter((entry) => !entry.missing && entry.updatedAt >= cutoff)
            .sort((a, b) => b.tokens - a.tokens)
            .slice(0, 5);
    }
    catch {
        return _jsx("p", { className: css.empty, role: "alert", children: t('error') });
    }
    const maxTokens = Math.max(1, ...buckets.map((bucket) => bucket.tokens));
    const hitTokens = total.cacheReadTokens + total.inputTokens;
    const hitRate = hitTokens === 0 ? 0 : total.cacheReadTokens / hitTokens;
    return (_jsxs("div", { className: css.section, children: [_jsxs("div", { className: css.toolbar, children: [_jsx(GlassSegmented, { options: USAGE_RANGES.map(id => ({ value: id, label: t(`range.${id}`) })), value: range, onChange: setRange, label: t('rangeAria'), idOf: tabId, panelId: panelId }), modelKeys.length > 0 && (_jsx(DshDropdown, { label: t('model.all'), value: activeModel ?? '', options: [
                            { id: '', label: t('model.all') },
                            ...modelKeys.map(key => ({ id: key, label: modelLabel(key) })),
                        ], onChange: (id) => { setModelKey(id === '' ? null : id); } }))] }), _jsx("div", { id: panelId, role: "tabpanel", "aria-labelledby": tabId(range), children: total.sessions === 0 && total.inputTokens === 0 && total.outputTokens === 0 ? (_jsx("p", { className: css.empty, children: t('empty') })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: css.kpis, children: [_jsxs("div", { className: css.kpi, children: [_jsx("span", { className: css.kpiLabel, children: t('kpi.total') }), _jsx("span", { className: css.kpiValue, children: formatTokens(total.inputTokens + total.outputTokens + total.cacheReadTokens + total.cacheWriteTokens) })] }), _jsxs("div", { className: css.kpi, children: [_jsx("span", { className: css.kpiLabel, children: t('kpi.input') }), _jsx("span", { className: css.kpiValue, children: formatTokens(total.inputTokens) }), _jsxs("span", { className: css.kpiSub, children: [formatTokens(total.cacheWriteTokens), " ", t('kpi.write')] })] }), _jsxs("div", { className: css.kpi, children: [_jsx("span", { className: css.kpiLabel, children: t('kpi.output') }), _jsx("span", { className: css.kpiValue, children: formatTokens(total.outputTokens) })] }), _jsxs("div", { className: css.kpi, children: [_jsx("span", { className: css.kpiLabel, children: t('kpi.cache') }), _jsx("span", { className: css.kpiValue, children: formatTokens(total.cacheReadTokens) }), _jsxs("span", { className: css.kpiSub, children: [t('kpi.cacheRate'), " ", PERCENT.format(hitRate)] })] }), _jsxs("div", { className: css.kpi, children: [_jsx("span", { className: css.kpiLabel, children: t('kpi.time') }), _jsx("span", { className: css.kpiValue, children: formatDuration(total.llmMs) }), _jsxs("span", { className: css.kpiSub, children: [formatDuration(total.toolMs), " ", t('kpi.tool')] })] }), _jsxs("div", { className: css.kpi, children: [_jsx("span", { className: css.kpiLabel, children: t('kpi.sessions') }), _jsx("span", { className: css.kpiValue, children: total.sessions }), _jsxs("span", { className: css.kpiSub, children: [t('kpi.steps'), " ", total.steps] })] })] }), _jsxs("div", { className: css.breakdown, children: [_jsx("span", { className: css.breakdownLabel, children: t('breakdown') }), _jsx("div", { className: css.bars, children: buckets.map((bucket) => (_jsxs("div", { className: css.barWrap, children: [_jsx("div", { className: css.bar, role: "img", "aria-label": `${bucketLabel(bucket.start, range)}: ${formatTokens(bucket.tokens)}`, title: formatTokens(bucket.tokens), style: { height: `${Math.max(2, Math.round((bucket.tokens / maxTokens) * 100))}%` } }), _jsx("span", { className: css.barLabel, children: bucketLabel(bucket.start, range) })] }, bucket.start))) })] }), _jsxs("div", { className: css.top, children: [_jsx("span", { className: css.breakdownLabel, children: t('topSessions') }), top.length === 0
                                    ? _jsx("p", { className: css.empty, children: t('topEmpty') })
                                    : top.map((entry, index) => (_jsxs("div", { className: css.topRow, children: [_jsx("span", { className: css.topRank, children: index + 1 }), _jsx("span", { className: css.topTitle, children: entry.title }), _jsx("span", { className: css.topTokens, children: formatTokens(entry.tokens) })] }, entry.id)))] })] })) })] }));
}
//# sourceMappingURL=UsagePanel.js.map