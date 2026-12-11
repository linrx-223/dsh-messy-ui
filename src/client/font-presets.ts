/**
 * Font-pairing presets: an interface (UI) font + a monospace code font as one
 * named pairing, each with a CJK-friendly stack. The stacks are *suggestions* —
 * they list the preferred faces first and fall back through the system stack,
 * so a face the user's machine does not have simply skips (the browser walks
 * the list). Picking a preset writes both stacks into `fontFamily` +
 * `codeFontFamily`; the 排版 group can still fine-tune each field afterwards.
 */
import type { CustomThemeConfig } from './config.ts'

/** One font-pairing id (drives the locale key shape). */
export type FontPresetId = 'default' | 'harmony' | 'misans' | 'lxgw' | 'source-han'

/** Locale key for a font pairing's name / description (see appearance-locales). */
export type FontCopyKey = `font.${FontPresetId}.${'name' | 'desc'}`

/** One named font pairing. */
export interface FontPreset {
  /** Stable id ('default' = leave the theme fonts untouched). */
  id: FontPresetId
  /** Locale key of the short display name. */
  nameKey: FontCopyKey
  /** Locale key of the one-line description. */
  descriptionKey: FontCopyKey
  /** Interface font stack ('default' uses '' = keep the stock stack). */
  uiFont: string
  /** Code-font stack ('default' uses '' = keep the stock stack). */
  codeFont: string
}

/** The stock look: no override, the theme's own stacks win. */
const DEFAULT_PRESET: FontPreset = {
  id: 'default',
  nameKey: 'font.default.name',
  descriptionKey: 'font.default.desc',
  uiFont: '',
  codeFont: '',
}

/** HarmonyOS Sans (SC 版覆盖中文) + 鸿蒙等宽，清爽克制。 */
const HARMONY: FontPreset = {
  id: 'harmony',
  nameKey: 'font.harmony.name',
  descriptionKey: 'font.harmony.desc',
  uiFont: "'HarmonyOS Sans SC', 'HarmonyOS Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, sans-serif",
  codeFont: "'HarmonyOS Sans Mono', 'JetBrains Mono', 'Cascadia Code', Consolas, 'PingFang SC', monospace",
}

/** 小米 MiSans（中文优化）+ JetBrains Mono，现代利落。 */
const MISANS: FontPreset = {
  id: 'misans',
  nameKey: 'font.misans.name',
  descriptionKey: 'font.misans.desc',
  uiFont: "'MiSans', 'HarmonyOS Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
  codeFont: "'JetBrains Mono', 'Cascadia Code', Consolas, 'MiSans', monospace",
}

/** 霞鹜文楷：楷体装饰风界面 + 文楷等宽代码，温润书卷气。 */
const LXGW: FontPreset = {
  id: 'lxgw',
  nameKey: 'font.lxgw.name',
  descriptionKey: 'font.lxgw.desc',
  uiFont: "'LXGW WenKai', '霞鹜文楷', 'Kaiti SC', 'STKaiti', 'KaiTi', serif",
  codeFont: "'LXGW WenKai Mono', 'LXGW WenKai', 'JetBrains Mono', Consolas, monospace",
}

/** 思源黑体（Noto/Source Han Sans SC）+ Fira Code，稳重清晰。 */
const SOURCE_HAN: FontPreset = {
  id: 'source-han',
  nameKey: 'font.source-han.name',
  descriptionKey: 'font.source-han.desc',
  uiFont: "'Source Han Sans SC', 'Noto Sans SC', 'HarmonyOS Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  codeFont: "'Fira Code', 'JetBrains Mono', 'Cascadia Code', Consolas, 'Noto Sans SC', monospace",
}

/** All shipped font pairings, in display order. */
export const FONT_PRESETS: readonly FontPreset[] = [
  DEFAULT_PRESET, HARMONY, MISANS, LXGW, SOURCE_HAN,
]

/** Id → font-preset lookup. */
export const FONT_PRESET_MAP: ReadonlyMap<string, FontPreset> = new Map(FONT_PRESETS.map((preset) => [preset.id, preset]))

/**
 * Resolve a font pairing to its theme fields.
 * @param id - preset id ('' / unknown / 'default' resolve to the neutral pair).
 * @returns the partial config fields for `fontFamily` / `codeFontFamily`.
 */
export function resolveFontPreset(id: string | undefined): Partial<CustomThemeConfig> {
  const preset = (id === undefined || id === '' ? undefined : FONT_PRESET_MAP.get(id)) ?? DEFAULT_PRESET
  return { fontFamily: preset.uiFont, codeFontFamily: preset.codeFont }
}
