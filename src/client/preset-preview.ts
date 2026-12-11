/**
 * Preview paint model shared by the preset thumbnails and the mini UI.
 *
 * A preview is only worth having if it cannot disagree with the interface it
 * advertises, so it reproduces the real paint stack instead of approximating
 * it. In the running app the wallpaper is never seen bare: the body paints its
 * own surface colour over the canvas, the dark scrim and the tone gradient sit
 * on top, and the columns then stack their own translucent fills (frame,
 * column, content root). One flat "surface" layer therefore shows far more
 * wallpaper than the user ever gets — in a light theme roughly three times as
 * much, which is exactly how a thumbnail and the clicked result end up looking
 * like two different themes. Every layer below mirrors one in custom.module.css:
 *
 *   canvas → body surface → wallpaper → [tone] → gradient → [dark scrim]
 *          → frame (sidebar fill) → sidebar column ×2 | center column ×2
 *
 * Geometry (radius, shadow, blur) is scaled down for the smaller canvas; ink
 * and alpha never are, so lightness and hue stay true in both themes.
 *
 * This module is pure: it turns a normalized config into `--pv-*` custom
 * properties. The stylesheets decide where each layer is painted and, through
 * `light-dark()`, which theme ink it takes.
 */
import {
  CORNER_RADIUS_PX, clampNumber, GLASS_LEVELS, normalizeConfig, surfaceShadowCss, SURFACE_SHADOW_RECIPE,
  WALLPAPER_TONE_CSS, type CustomThemeConfig,
} from './config.ts'

/** One preview paint model, as CSS custom properties (consumed by the preview stylesheets). */
export type ThemePreviewVars = Readonly<Record<string, string>>

/** How the liquid-glass material scales the theme's surface alphas while it is on. */
export interface PreviewMaterial {
  /** Multiplier applied to every surface opacity (1 = the material is off). */
  readonly alphaScale: number
}

/** Knobs of one preview. */
export interface PreviewOptions {
  /** The material context the theme is painted in (see {@link previewMaterialOf}). */
  readonly material?: PreviewMaterial
  /** Shadow geometry multiplier: 1 = the real interface, smaller = a thumbnail. */
  readonly shadowScale?: number
  /** Whether the engine accepts a free-text knob's value (accent, gradient, wallpaper). */
  readonly supports?: PreviewSupport
}

/** Value checks for free-text knobs, which can hold anything the user typed. */
export interface PreviewSupport {
  /** True when the value is a usable `<color>`. */
  color(value: string): boolean
  /** True when the value is a usable `background-image` layer. */
  image(value: string): boolean
}

const TRUSTING: PreviewSupport = { color: () => true, image: () => true }

/** Every surface at full opacity (the material is off). */
const NO_MATERIAL: PreviewMaterial = { alphaScale: 1 }

/** A box-shadow layer that paints nothing (for the shadowless level inside a shadow list). */
const NO_SHADOW = '0 0 0 transparent'

/** The engine's own value checks; environments without CSS.supports trust every value. */
export const cssSupports: PreviewSupport = typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
  ? {
      color: (value) => CSS.supports('color', value),
      image: (value) => CSS.supports('background-image', value),
    }
  : TRUSTING

  /**
   * The material context a preview is painted in. While the liquid-glass
   * material owns the surfaces it scales the five surface alphas by the
   * remaining transparency (see alphaOf in liquid-glass.ts); a preview painted
   * without that scale would show more surface than the interface does.
   * @param config - the effective config the theme runs in (undefined = off).
   * @returns the alpha multiplier to paint with.
   */
export function previewMaterialOf(config: CustomThemeConfig | undefined): PreviewMaterial {
  if (config === undefined || !config.liquidGlassEnabled) return NO_MATERIAL
  const base = clampNumber(config.liquidGlassBase, 0, 100, 0)
  return base === 0 ? NO_MATERIAL : { alphaScale: (100 - base) / 100 }
}

const escapeUrl = (text: string): string => text.replaceAll('"', '\\"')

/**
 * Paint one theme. Mirrors applyConfig value-for-value: every alpha is the
 * one the applier would write, the dark brand colour is the one the dark
 * theme's ramp resolves to, and an invalid free-text knob degrades the same
 * way the interface does (an unusable gradient paints nothing) instead of
 * blanking the whole preview.
 * @param config - a normalized config.
 * @param options - material context, shadow scale and value checks.
 * @returns the `--pv-*` custom properties for the preview stylesheets.
 */
export function themePreviewVars(config: CustomThemeConfig, options: PreviewOptions = {}): ThemePreviewVars {
  const { material = NO_MATERIAL, shadowScale = 1, supports = TRUSTING } = options
  const percent = (value: number): string =>
    `${Math.round(Math.min(100, Math.max(0, value)) * material.alphaScale)}%`
  const ink = (token: string, alpha: number): string =>
    `color-mix(in srgb, ${token} ${percent(alpha)}, transparent)`
  // The material owns the five surface alphas only (alphaOf in
  // liquid-glass.ts); the scrim is written unscaled, like the gradient.
  const scrim = (value: number): string => `${Math.round(Math.min(100, Math.max(0, value)))}%`

  const accent = supports.color(config.accent) ? config.accent : 'var(--dsw-alias-brand-primary)'
  // The dark theme's brand colour: the dark-accent override, else the ramp's
  // 400 step the stylesheet derives from the main accent.
  const darkAccent = config.darkAccent !== '' && supports.color(config.darkAccent)
    ? config.darkAccent
    : `color-mix(in srgb, ${accent} 78%, white)`
  const wallpaperUrl = config.wallpaper === '' ? 'none' : `url("${escapeUrl(config.wallpaper)}")`
  const wash = config.gradient === ''
    // No gradient of its own: an accent-graded wash keeps the preset's hue legible.
    ? `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 33%, transparent))`
    : config.gradient
  const radius = CORNER_RADIUS_PX[config.cornerRadius] ?? 10
  const scaled = config.surfaceShadow === 'inherit'
    ? undefined
    : surfaceShadowCss(SURFACE_SHADOW_RECIPE[config.surfaceShadow], shadowScale)
  // 'inherit' keeps the host's own shadow tier; 'none' becomes a no-op layer so
  // it can share a box-shadow list with the previews' inner highlight.
  const shadow = scaled === undefined ? 'var(--dsw-shadow-lv2)' : scaled === 'none' ? NO_SHADOW : scaled

  return {
    // Wallpaper stack (painted bottom-up by the stylesheet).
    '--pv-wallpaper': wallpaperUrl !== 'none' && supports.image(wallpaperUrl) ? wallpaperUrl : 'none',
    '--pv-tone': config.wallpaperTone === 'inherit' ? 'none' : WALLPAPER_TONE_CSS[config.wallpaperTone] ?? 'none',
    '--pv-wash': supports.image(wash) ? wash : 'none',
    '--pv-scrim': `light-dark(transparent, color-mix(in srgb, var(--dsu-pv-ink) ${scrim(config.darkScrim)}, transparent))`,
    // light-dark() takes colours only, so each theme branch is a whole colour:
    // the main surface follows surfaceOpacity in light, darkSurfaceOpacity in dark.
    '--pv-main-fill': `light-dark(${ink('var(--dsu-pv-base)', config.surfaceOpacity)}, ${ink('var(--dsu-pv-base)', config.darkSurfaceOpacity ?? config.surfaceOpacity)})`,
    '--pv-side-fill': ink('var(--dsu-pv-side)', config.sidebarOpacity),
    '--pv-chat-fill': ink('var(--dsu-pv-base)', config.chatSurfaceOpacity),
    '--pv-input-fill': ink('var(--dsu-pv-input)', config.inputOpacity),
    // Accent: as painted in the light theme, and as the dark theme resolves it.
    '--pv-accent': accent,
    '--pv-brand': `light-dark(${accent}, ${darkAccent})`,
    '--pv-radius': `${radius}px`,
    '--pv-shadow': shadow,
    '--pv-blur': `${clampNumber(config.wallpaperBlur, 0, 60, 0)}px`,
    '--pv-saturate': String(GLASS_LEVELS[config.glass]?.saturate ?? 1.25),
    '--pv-vignette': config.vignette ? '1' : '0',
    '--pv-scrollbar': config.scrollbarAccent ? '0.3' : '0',
  }
}

/**
 * Paint a preset for the gallery: its partial config over the shipped
 * defaults, in the material context the app currently runs in (clicking the
 * preset keeps that material, so its thumbnail must too).
 * @param preset - a preset's partial config.
 * @param material - the running app's material context.
 * @param shadowScale - shadow geometry multiplier for the thumbnail.
 * @param supports - value checks for free-text knobs.
 * @returns the `--pv-*` custom properties for the preset's thumbnail.
 */
export function presetPreviewVars(
  preset: Partial<CustomThemeConfig>,
  material: PreviewMaterial,
  shadowScale: number,
  supports: PreviewSupport = TRUSTING,
): ThemePreviewVars {
  return themePreviewVars(normalizeConfig(undefined, preset), { material, shadowScale, supports })
}
