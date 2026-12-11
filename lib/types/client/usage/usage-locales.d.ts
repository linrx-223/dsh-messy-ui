/** Locale dictionaries for the app-usage surface (settings section + overlay). */
/** Dictionary namespace owned by the usage surface. */
export declare const USAGE_NS = "ui-custom.usage";
/** All usage copy keys. */
export type UsageKey = 'nav' | 'title' | 'intro' | 'close' | 'empty' | 'loading' | 'error' | 'model.all' | 'range.year' | 'range.month' | 'range.week' | 'range.days3' | 'rangeAria' | 'kpi.total' | 'kpi.input' | 'kpi.output' | 'kpi.cache' | 'kpi.cacheRate' | 'kpi.time' | 'kpi.sessions' | 'kpi.steps' | 'kpi.write' | 'kpi.tool' | 'breakdown' | 'topSessions' | 'topEmpty';
/** Simplified Chinese copy. */
export declare const zh: Record<UsageKey, string>;
/** English copy. */
export declare const en: Record<UsageKey, string>;
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The app-usage surface copy. */
        usage: UsageKey;
        /** The registered (collision-free) namespace string. */
        'ui-custom.usage': UsageKey;
    }
}
//# sourceMappingURL=usage-locales.d.ts.map