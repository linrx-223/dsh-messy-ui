/** Locale dictionaries for the app-usage surface (settings section + overlay). */

/** Dictionary namespace owned by the usage surface. */
export const USAGE_NS = 'ui-custom.usage'

/** All usage copy keys. */
export type UsageKey =
  | 'nav' | 'title' | 'intro' | 'close' | 'empty' | 'loading' | 'error'
  | 'model.all'
  | 'range.year' | 'range.month' | 'range.week' | 'range.days3' | 'rangeAria'
  | 'kpi.total' | 'kpi.input' | 'kpi.output' | 'kpi.cache' | 'kpi.cacheRate' | 'kpi.time' | 'kpi.sessions' | 'kpi.steps'
  | 'kpi.write' | 'kpi.tool'
  | 'breakdown' | 'topSessions' | 'topEmpty'

/** Simplified Chinese copy. */
export const zh: Record<UsageKey, string> = {
  nav: '用量',
  title: '用量',
  intro: '按时间窗口查看所用模型的 Token 用量、缓存命中与使用时长，也可切换查看具体某个模型的用量。数据来自各会话的用量投影（token-meter / session-stats）。',
  close: '关闭',
  empty: '该时间范围内暂无用量数据。',
  loading: '正在读取会话用量…',
  error: '用量数据读取失败，请稍后重试。',
  'model.all': '全部模型',
  'range.year': '近一年',
  'range.month': '近一月',
  'range.week': '近一周',
  'range.days3': '近三天',
  rangeAria: '用量时间范围',
  'kpi.total': '总 Token',
  'kpi.input': '输入 Token',
  'kpi.output': '输出 Token',
  'kpi.cache': '缓存命中',
  'kpi.cacheRate': '缓存命中率',
  'kpi.time': '使用时长',
  'kpi.sessions': '会话数',
  'kpi.steps': '执行步数',
  'kpi.write': '写入',
  'kpi.tool': '工具',
  breakdown: '用量趋势',
  topSessions: '会话用量排行',
  topEmpty: '暂无会话用量。',
}

/** English copy. */
export const en: Record<UsageKey, string> = {
  nav: 'Usage',
  title: 'Usage',
  intro: 'Token usage, cache hits, and model time across your sessions, filtered by time window or by a specific model. Data comes from each session\'s usage projections (token-meter / session-stats).',
  close: 'Close',
  empty: 'No usage data in this range yet.',
  loading: 'Reading session usage…',
  error: 'Usage data failed to load. Please try again.',
  'model.all': 'All models',
  'range.year': 'Last year',
  'range.month': 'Last month',
  'range.week': 'Last week',
  'range.days3': 'Last 3 days',
  rangeAria: 'Usage time range',
  'kpi.total': 'Total tokens',
  'kpi.input': 'Input tokens',
  'kpi.output': 'Output tokens',
  'kpi.cache': 'Cache hits',
  'kpi.cacheRate': 'Cache hit rate',
  'kpi.time': 'Model time',
  'kpi.sessions': 'Sessions',
  'kpi.steps': 'Steps',
  'kpi.write': 'write',
  'kpi.tool': 'tool',
  breakdown: 'Usage trend',
  topSessions: 'Top sessions',
  topEmpty: 'No session usage yet.',
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The app-usage surface copy. */
    usage: UsageKey
    /** The registered (collision-free) namespace string. */
    'ui-custom.usage': UsageKey
  }
}
