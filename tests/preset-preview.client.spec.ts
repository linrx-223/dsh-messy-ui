// @vitest-environment node
/**
 * Preview paint model (preset thumbnails + mini UI): every value the
 * stylesheet paints with must be the one the applier writes for the same
 * config, or a preview shows a theme the user never gets.
 */
import { describe, expect, it } from 'vitest'
import { DEFAULTS, normalizeConfig, type CustomThemeConfig } from '../src/client/config.ts'
import { PRESET_MAP } from '../src/client/presets.ts'
import {
  previewMaterialOf, presetPreviewVars, themePreviewVars, type PreviewSupport,
} from '../src/client/preset-preview.ts'

const theme = (patch: Partial<CustomThemeConfig>): CustomThemeConfig => normalizeConfig(patch, undefined)
const vars = (config: CustomThemeConfig) => themePreviewVars(config)
const of = (id: string): CustomThemeConfig => normalizeConfig(undefined, PRESET_MAP.get(id)?.config)

/** The main-surface fill: light-dark() takes colours only, so each branch is a whole colour. */
const mainFill = (light: number, dark: number = light): string =>
  `light-dark(color-mix(in srgb, var(--dsu-pv-base) ${light}%, transparent), color-mix(in srgb, var(--dsu-pv-base) ${dark}%, transparent))`

/** Value checks that reject exactly the listed strings. */
const rejecting = (...bad: string[]): PreviewSupport => ({
  color: (value) => !bad.includes(value),
  image: (value) => !bad.includes(value),
})

describe('themePreviewVars — alphas are the applier\'s', () => {
  it('paints each surface with its own opacity and the scrim with the dark-scrim knob', () => {
    const paint = vars(of('ink-teal'))
    expect(paint['--pv-main-fill']).toBe(mainFill(40))
    expect(paint['--pv-side-fill']).toBe('color-mix(in srgb, var(--dsu-pv-side) 40%, transparent)')
    expect(paint['--pv-chat-fill']).toContain(' 64%, transparent')
    expect(paint['--pv-input-fill']).toContain(' 70%, transparent')
    expect(paint['--pv-scrim']).toBe('light-dark(transparent, color-mix(in srgb, var(--dsu-pv-ink) 18%, transparent))')
    // The scrim only exists in the dark theme.
    expect(paint['--pv-scrim'].startsWith('light-dark(transparent,')).toBe(true)
  })

  it('lets the dark main surface follow darkSurfaceOpacity, not surfaceOpacity', () => {
    const paint = vars(theme({ surfaceOpacity: 42, darkSurfaceOpacity: 30 }))
    expect(paint['--pv-main-fill']).toBe(mainFill(42, 30))
    // Unset, it derives from the live surface opacity like the applier does.
    expect(vars(theme({ surfaceOpacity: 55 }))['--pv-main-fill']).toBe(mainFill(55))
  })

  it('scales every surface alpha by the liquid-glass material context', () => {
    // While the material is on it owns the surfaces: alphaOf() in
    // liquid-glass.ts multiplies each opacity by the remaining transparency.
    const config = theme({ surfaceOpacity: 30, sidebarOpacity: 30, chatSurfaceOpacity: 52, inputOpacity: 60, darkScrim: 25 })
    const paint = themePreviewVars(config, { material: { alphaScale: 0.8 } })
    expect(paint['--pv-main-fill']).toBe(mainFill(24))
    expect(paint['--pv-side-fill']).toContain(' 24%, transparent')
    expect(paint['--pv-chat-fill']).toContain(' 42%, transparent')
    expect(paint['--pv-input-fill']).toContain(' 48%, transparent')
    // ...and nothing else: the applier writes the scrim (like the gradient)
    // unscaled, so the preview must not dim the wallpaper the material never dims.
    expect(paint['--pv-scrim']).toContain(' 25%, transparent')
  })

  it('reads the material context off the running config', () => {
    expect(previewMaterialOf(undefined)).toEqual({ alphaScale: 1 })
    expect(previewMaterialOf(theme({ liquidGlassEnabled: false, liquidGlassBase: 40 }))).toEqual({ alphaScale: 1 })
    expect(previewMaterialOf(theme({ liquidGlassEnabled: true, liquidGlassBase: 20 }))).toEqual({ alphaScale: 0.8 })
    // A material that paints no base leaves the theme alphas untouched.
    expect(previewMaterialOf(theme({ liquidGlassEnabled: true, liquidGlassBase: 0 }))).toEqual({ alphaScale: 1 })
  })
})

describe('themePreviewVars — material knobs', () => {
  it('follows the glass level for blur and saturation', () => {
    expect(vars(of('ink-teal'))['--pv-blur']).toBe('6px')
    expect(vars(of('ink-teal'))['--pv-saturate']).toBe('1.15')
    expect(vars(of('ink-violet'))['--pv-blur']).toBe('14px')
    expect(vars(of('ink-violet'))['--pv-saturate']).toBe('1.25')
    expect(vars(theme({ glass: 'mica' }))['--pv-blur']).toBe('22px')
    expect(vars(theme({ glass: 'off' }))['--pv-blur']).toBe('0px')
    expect(vars(theme({ glass: 'off' }))['--pv-saturate']).toBe('1')
    // An explicit radius outranks the level, exactly as resolveGlass resolves it.
    expect(vars(theme({ glass: 'light', wallpaperBlur: 9 }))['--pv-blur']).toBe('9px')
  })

  it('maps the corner radius per level and scales the shadow without touching its ink', () => {
    expect(vars(of('ink-teal'))['--pv-radius']).toBe('14px')
    expect(vars(of('ink-blue'))['--pv-radius']).toBe('10px')
    expect(vars(theme({ cornerRadius: 'xl' }))['--pv-radius']).toBe('18px')
    // 'inherit' is the stock look: the plugin's own 10px fallback.
    expect(vars(DEFAULTS)['--pv-radius']).toBe('10px')

    const mistGray = themePreviewVars(of('mist-gray'), { shadowScale: 0.25 })
    expect(mistGray['--pv-shadow']).toBe('0 3.5px 9px color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 16%, transparent)')
    expect(vars(of('ink-teal'))['--pv-shadow']).toBe('0 8px 24px color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 10%, transparent)')
    // 'inherit' keeps the host's shadow tier; 'none' stays a list-safe no-op layer.
    expect(vars(DEFAULTS)['--pv-shadow']).toBe('var(--dsw-shadow-lv2)')
    expect(vars(theme({ surfaceShadow: 'none' }))['--pv-shadow']).toBe('0 0 0 transparent')
  })

  it('resolves the dark brand colour the way the dark theme does', () => {
    // No dark-accent override: the ramp's 400 step (accent lightened 22%).
    expect(vars(of('ink-teal'))['--pv-brand']).toBe('light-dark(#1e8f7e, color-mix(in srgb, #1e8f7e 78%, white))')
    expect(vars(of('ink-violet'))['--pv-brand']).toBe('light-dark(#8268c4, #8268c4)')
    expect(vars(theme({ accent: '#123456', darkAccent: '#abcdef' }))['--pv-brand']).toBe('light-dark(#123456, #abcdef)')
  })

  it('paints the wallpaper stack: gradient, tone, wallpaper, vignette and scrollbar flags', () => {
    const plain = vars(DEFAULTS)
    expect(plain['--pv-tone']).toBe('none')
    expect(plain['--pv-wallpaper']).toBe('none')
    expect(plain['--pv-vignette']).toBe('0')
    expect(plain['--pv-scrollbar']).toBe('0')

    const full = vars(theme({
      gradient: 'linear-gradient(red, blue)', wallpaper: '/wall paper.png', wallpaperTone: 'dim',
      vignette: true, scrollbarAccent: true,
    }))
    expect(full['--pv-wash']).toBe('linear-gradient(red, blue)')
    expect(full['--pv-wallpaper']).toBe('url("/wall paper.png")')
    expect(full['--pv-tone']).toContain('34%, transparent')
    expect(full['--pv-vignette']).toBe('1')
    // The scrollbar thumb is the accent at 30%, as the stylesheet's ramp paints it.
    expect(full['--pv-scrollbar']).toBe('0.3')
  })
})

describe('themePreviewVars — free-text knobs', () => {
  it('builds the no-gradient fallback with color-mix, so any colour syntax works', () => {
    // `${accent}55` only extended six-digit hex; rgb()/hsl() input broke it.
    const paint = vars(theme({ accent: 'rgb(1 2 3)' }))
    expect(paint['--pv-wash']).toBe('linear-gradient(135deg, rgb(1 2 3), color-mix(in srgb, rgb(1 2 3) 33%, transparent))')
    expect(paint['--pv-accent']).toBe('rgb(1 2 3)')
    // A preset that ships a gradient paints that gradient, nothing derived.
    expect(vars(of('apricot-gold'))['--pv-wash']).toBe(PRESET_MAP.get('apricot-gold')?.config.gradient)
  })

  it('falls back to the theme brand colour instead of a hardcoded blue', () => {
    const paint = themePreviewVars(theme({ accent: 'not a colour' }), { supports: rejecting('not a colour') })
    expect(paint['--pv-accent']).toBe('var(--dsw-alias-brand-primary)')
    expect(paint['--pv-wash']).toBe('linear-gradient(135deg, var(--dsw-alias-brand-primary), color-mix(in srgb, var(--dsw-alias-brand-primary) 33%, transparent))')
  })

  it('drops only the unusable layer instead of blanking the whole preview', () => {
    const broken = 'linear-gradient(oops'
    const paint = themePreviewVars(theme({ gradient: broken, wallpaper: '/w.png', darkScrim: 22 }), { supports: rejecting(broken) })
    // The interface paints no gradient for an invalid one; the rest of the stack stays.
    expect(paint['--pv-wash']).toBe('none')
    expect(paint['--pv-wallpaper']).toBe('url("/w.png")')
    expect(paint['--pv-scrim']).toContain(' 22%, transparent')
  })
})

describe('presetPreviewVars', () => {
  it('is the preset over the shipped defaults, painted in the given material context', () => {
    const paint = presetPreviewVars(PRESET_MAP.get('ink-teal')?.config ?? {}, { alphaScale: 0.8 }, 0.25)
    expect(paint).toEqual(themePreviewVars(of('ink-teal'), { material: { alphaScale: 0.8 }, shadowScale: 0.25 }))
    expect(paint['--pv-main-fill']).toBe(mainFill(32))
    // A preset's glass level reaches the blur through the same merge the loader uses.
    expect(paint['--pv-blur']).toBe('6px')
  })

  it('gives the six shipped presets visibly different paint', () => {
    const keys = ['--pv-accent', '--pv-main-fill', '--pv-scrim', '--pv-radius', '--pv-shadow', '--pv-blur'] as const
    const signatures = new Set(
      [...PRESET_MAP.values()].map((preset) => keys.map((key) => presetPreviewVars(preset.config, { alphaScale: 1 }, 0.25)[key]).join('|')),
    )
    expect(signatures.size).toBe(6)
    // Readable by lightness → material → accent: opacity 28..42, light vs frosted, one accent per preset.
    expect(new Set([...PRESET_MAP.values()].map((preset) => presetPreviewVars(preset.config, { alphaScale: 1 }, 0.25)['--pv-blur'])).size).toBe(2)
    expect(new Set([...PRESET_MAP.values()].map((preset) => presetPreviewVars(preset.config, { alphaScale: 1 }, 0.25)['--pv-accent'])).size).toBe(6)
  })
})
