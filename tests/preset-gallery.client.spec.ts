// @vitest-environment jsdom
/**
 * Preset gallery + mini UI: DOM behaviour and stylesheet structure.
 * The thumbnail is a layered window mock painted from the theme's own values
 * (never a flat background), the「当前」card paints the theme the document
 * shows, and the previews keep to their backdrop budget (the mini UI's chat
 * glass is the only backdrop-filter either stylesheet declares).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { createElement, type ReactElement } from 'react'

// The appearance selector opens through the host Menu primitive; that package
// ships its own CSS modules, which this suite does not process. Stub the two
// atoms so the section mounts without the host package (the selectors'
// trigger is not what this suite asserts).
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  IconChevronDownOutlineRegular: () => null,
  Menu: () => null,
}))
import { AppearanceSection } from '../src/client/appearance/AppearanceSection.tsx'
import { AppearancePreview } from '../src/client/appearance/AppearancePreview.tsx'
import { normalizeConfig, type CustomThemeConfig } from '../src/client/config.ts'
import { PRESET_MAP } from '../src/client/presets.ts'

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const read = (rel: string): string => readFileSync(resolve(process.cwd(), rel), 'utf8')
const sectionCss = read('src/client/appearance/AppearanceSection.module.css')
const previewCss = read('src/client/appearance/AppearancePreview.module.css')
const customCss = read('src/client/custom.module.css')

/** The declarations of one class block. */
const block = (css: string, cls: string): string => css.match(new RegExp(`(?:^|\\n)\\.${cls}\\s*\\{[^}]*\\}`))?.[0] ?? ''

const t = (key: string): string => key

let root: Root | null = null
let container: HTMLDivElement | null = null

function mount(element: ReactElement): HTMLDivElement {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => { root!.render(element) })
  return container
}

afterEach(() => {
  if (root !== null) act(() => { root!.unmount() })
  root = null
  container?.remove()
  container = null
  document.body.replaceChildren()
})

const stateOf = (patch: Record<string, unknown> = {}): Record<string, unknown> => {
  const config: CustomThemeConfig = normalizeConfig({ accent: '#4176e6' }, undefined)
  return {
    status: 'ready', writable: true,
    values: { accent: '#4176e6' }, draft: { accent: '#4176e6' },
    draftConfig: config, shown: config,
    dirty: false, saving: false, error: null, previewing: false, myPresets: [], activePreset: null,
    ...patch,
  }
}

function renderSection(state: Record<string, unknown>): HTMLDivElement {
  return mount(createElement(AppearanceSection, {
    t: t as never,
    useAppearance: ((sel: (value: unknown) => unknown) => sel(state)) as never,
    setField: () => {}, applyFontPreset: () => {}, randomInspiration: () => {}, resetGroup: () => {},
    preview: () => {}, applyPreset: () => {}, saveMyPreset: () => {}, removeMyPreset: () => {},
    applyMyPreset: () => {}, cancelPreview: () => {}, save: () => {}, resetAll: () => {},
    renderSlot: () => null, close: () => {},
  } as never))
}

const cardNamed = (view: HTMLDivElement, name: string): HTMLElement =>
  [...view.querySelectorAll<HTMLElement>('button')].find((node) => node.querySelector('.presetName')?.textContent === name)!
  ?? expect.unreachable(`no preset card named ${name}`)

describe('preset gallery — each card paints its own theme', () => {
  it('carries the preset values as --pv-* properties and tags the glass level', () => {
    const view = renderSection(stateOf())
    const teal = cardNamed(view, 'preset.ink-teal.name')
    expect(teal.style.getPropertyValue('--pv-wash')).toContain('rgb(30 143 126')
    expect(teal.style.getPropertyValue('--pv-accent')).toBe('#1e8f7e')
    // glass: 'light' reaches the blur (6px), and the tag names the level.
    expect(teal.style.getPropertyValue('--pv-blur')).toBe('6px')
    expect(teal.querySelector('.presetGlass')?.textContent).toBe('glass.light')
    const violet = cardNamed(view, 'preset.ink-violet.name')
    expect(violet.style.getPropertyValue('--pv-blur')).toBe('14px')
    expect(violet.querySelector('.presetGlass')?.textContent).toBe('glass.frosted')
    // The thumbnails differ where the presets differ.
    expect(teal.style.getPropertyValue('--pv-main-fill')).not.toBe(violet.style.getPropertyValue('--pv-main-fill'))
  })

  it('is a layered window mock, not a flat background', () => {
    const view = renderSection(stateOf())
    const card = cardNamed(view, 'preset.ink-teal.name')
    const preview = card.querySelector<HTMLElement>('.presetPreview')!
    // Decorative for assistive tech; the card's name stays the preset's.
    expect(preview.getAttribute('aria-hidden')).toBe('true')
    expect(preview.style.background).toBe('')
    expect(preview.querySelector('.presetWindow .presetSide .presetNavActive')).not.toBeNull()
    expect(preview.querySelector('.presetWindow .presetMain .presetComposer .presetSend')).not.toBeNull()
  })

  it("paints the「当前」card from the theme the document shows, not the factory values", () => {
    const shown = normalizeConfig({ ...PRESET_MAP.get('ink-teal')?.config, accent: '#ff0000' }, undefined)
    const view = renderSection(stateOf({ activePreset: { kind: 'shipped', id: 'ink-teal' }, shown }))
    const teal = cardNamed(view, 'preset.ink-teal.name')
    expect(teal.style.getPropertyValue('--pv-accent')).toBe('#ff0000')
    expect(teal.getAttribute('aria-pressed')).toBe('true')
    expect(teal.querySelector('.presetBadge')?.textContent).toBe('activePreset')
    // The other cards keep their own paint.
    const blue = cardNamed(view, 'preset.ink-blue.name')
    expect(blue.style.getPropertyValue('--pv-accent')).toBe('#3f63d8')
    expect(blue.getAttribute('aria-pressed')).toBe('false')
  })

  it('scales the gallery paint by the running material context', () => {
    const shown = normalizeConfig({ liquidGlassEnabled: true, liquidGlassBase: 20 }, undefined)
    const view = renderSection(stateOf({ shown }))
    // ink-teal ships surfaceOpacity 40; the material leaves 80% of it.
    expect(cardNamed(view, 'preset.ink-teal.name').style.getPropertyValue('--pv-side-fill')).toContain(' 32%, transparent')
  })

  it("paints the「当前」card in the running material context too", () => {
    const shown = normalizeConfig({ ...PRESET_MAP.get('ink-teal')?.config, liquidGlassEnabled: true, liquidGlassBase: 20 }, undefined)
    const view = renderSection(stateOf({ activePreset: { kind: 'shipped', id: 'ink-teal' }, shown }))
    // The surfaces on screen are the material-scaled ones (40% → 32%); the card
    // that claims to show them must paint exactly those.
    expect(cardNamed(view, 'preset.ink-teal.name').style.getPropertyValue('--pv-side-fill')).toContain(' 32%, transparent')
    // The scrim is the one dark-theme layer the applier writes unscaled.
    expect(cardNamed(view, 'preset.ink-teal.name').style.getPropertyValue('--pv-scrim')).toContain(' 18%, transparent')
  })
})

describe('mini UI — glass, radius and shadow follow the draft', () => {
  const paintOf = (patch: Partial<CustomThemeConfig>): HTMLElement => {
    const view = mount(createElement(AppearancePreview, { config: normalizeConfig(patch, undefined), badgeLabel: 'preview' }))
    return view.firstElementChild as HTMLElement
  }

  it('is the only backdrop-filter in the previews, and drops the layer when glass is off', () => {
    expect(paintOf({ glass: 'off' }).style.getPropertyValue('--pv-glass')).toBe('none')
    expect(paintOf({ glass: 'light' }).style.getPropertyValue('--pv-glass')).toBe('blur(3px) saturate(1.15)')
    expect(paintOf({ glass: 'frosted' }).style.getPropertyValue('--pv-glass')).toBe('blur(7px) saturate(1.25)')
    expect(paintOf({ glass: 'mica' }).style.getPropertyValue('--pv-glass')).toBe('blur(11px) saturate(1.1)')
    // An explicit radius is honoured, not the level's default.
    expect(paintOf({ glass: 'light', wallpaperBlur: 4 }).style.getPropertyValue('--pv-glass')).toBe('blur(2px) saturate(1.15)')
  })

  it('carries the corner radius and the scaled shadow of the draft', () => {
    expect(paintOf({ cornerRadius: 'lg' }).style.getPropertyValue('--pv-radius')).toBe('14px')
    expect(paintOf({ cornerRadius: 'sm' }).style.getPropertyValue('--pv-radius')).toBe('6px')
    expect(paintOf({ surfaceShadow: 'strong' }).style.getPropertyValue('--pv-shadow')).toBe('0 12px 28px color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 26%, transparent)')
  })
})

describe('preview stylesheets — structure', () => {
  it('the thumbnail paints the real wallpaper stack and the columns over it', () => {
    const strip = block(sectionCss, 'presetPreview')
    expect(strip).toContain('height: 64px')
    expect(strip).toContain('background-color: var(--dsu-pv-canvas)')
    const layers = (strip.match(/background-image:([^;]*);/)?.[1] ?? '').split(',').map((layer) => layer.trim())
    // Top-down, one entry per layer the shell paints over the canvas: the frame
    // (the strip's margin is the title bar — the wallpaper is never seen bare),
    // the dark scrim, the grain, then wallpaper → tone → gradient → body surface.
    expect(layers).toEqual([
      'linear-gradient(var(--pv-side-fill) 0 0)',
      'linear-gradient(var(--pv-scrim) 0 0)',
      'var(--dsu-pv-noise)',
      'var(--pv-wash)',
      'var(--pv-tone)',
      'var(--pv-wallpaper)',
      'linear-gradient(var(--pv-main-fill) 0 0)',
    ])
    // Only the grain blends; every other layer is plain alpha compositing.
    expect(strip.match(/background-blend-mode:([^;]*);/)?.[1].trim()).toBe('normal, normal, overlay, normal, normal, normal, normal')
    const window = block(sectionCss, 'presetWindow')
    // One layer per layer the shell paints on top of the frame: sidebar ×2, center column ×2.
    expect(window.match(/var\(--pv-side-fill\)/g)).toHaveLength(2)
    expect(window.match(/var\(--pv-main-fill\)/g)).toHaveLength(2)
    expect(window).toContain('border-radius: calc(var(--pv-radius, 10px) * 0.8)')
    expect(window).toContain('box-shadow: var(--pv-shadow)')
  })

  it('the gallery declares no backdrop-filter; the mini UI declares exactly one', () => {
    // Declarations only (comments may name the property).
    const declarations = (css: string): string[] => css.match(/[-a-z]*backdrop-filter\s*:[^;}]*/g) ?? []
    expect(declarations(sectionCss)).toEqual([])
    // One element (the chat glass), standard + prefixed declaration.
    expect(declarations(previewCss)).toEqual([
      '-webkit-backdrop-filter: var(--pv-glass, none)',
      'backdrop-filter: var(--pv-glass, none)',
    ])
    expect(block(previewCss, 'chat')).toContain('backdrop-filter: var(--pv-glass, none)')
  })

  it('the mini UI derives radius, shadow and vignette from the shared paint model', () => {
    expect(block(previewCss, 'mock')).toContain('border-radius: var(--pv-radius, 12px)')
    expect(block(previewCss, 'mock')).toContain('var(--pv-shadow)')
    expect(block(previewCss, 'mock')).toContain('var(--pv-vignette, 0)')
    expect(block(previewCss, 'chat')).toContain('border-radius: calc(var(--pv-radius, 12px) * 0.7)')
    expect(block(previewCss, 'inputField')).toContain('border-radius: calc(var(--pv-radius, 12px) * 0.45)')
    // The chat glass hints at thickness with an inner highlight and a lower shade line.
    expect(block(previewCss, 'chat')).toContain('inset 0 1px 0')
    expect(block(previewCss, 'chat')).toContain('inset 0 -1px 0')
  })

  it('the shared inks follow the active theme and the real scrim colour', () => {
    // Declared on body: the host's --dsw-static-* palette lives there, and a
    // custom property resolves its var() references where it is declared.
    const tokens = customCss.match(/\nbody\s*\{[^}]*--dsu-pv-canvas[\s\S]*?\n\}/)?.[0] ?? ''
    expect(tokens).not.toContain(':root')
    expect(tokens).toContain('--dsu-pv-canvas: light-dark(var(--dsw-static-neutral-bluish-00), #121212)')
    expect(tokens).toContain('--dsu-pv-ink: var(--dsw-static-neutral-bluish-1000')
    expect(tokens).toContain('--dsu-pv-noise: url("data:image/svg+xml')
    expect(tokens).toContain('--dsu-pv-grain: url("data:image/svg+xml')
  })

  it('both grain tiles are a neutral grey in the space CSS blends in', () => {
    // They blend with `overlay`, neutral only for mid-grey in sRGB. SVG filters
    // default to linearRGB, where mid-grey converts to 0.735 in sRGB and the
    // grain lightened every dark wash by half (measured against the real stack).
    const tokens = customCss.match(/\nbody\s*\{[^}]*--dsu-pv-canvas[\s\S]*?\n\}/)?.[0] ?? ''
    for (const name of ['--dsu-pv-noise', '--dsu-pv-grain']) {
      const tile = tokens.match(new RegExp(`${name}: url\\("([^"]*)"\\)`))?.[1] ?? ''
      expect(tile, name).toContain(`color-interpolation-filters='sRGB'`)
      const transfers = [...tile.matchAll(/feFunc[RGB] type='linear' slope='([\d.]+)' intercept='([\d.]+)'/g)].map((m) => [Number(m[1]), Number(m[2])])
      // R, G, B share one grey transfer; alpha is forced opaque.
      expect(transfers, name).toHaveLength(3)
      for (const [slope, intercept] of transfers) expect(slope / 2 + intercept, name).toBe(0.5)
      expect(tile, name).toContain(`feFuncA type='linear' slope='0' intercept='1'`)
    }
  })

  it('gives every card the same height and answers hover and selection in the thumbnail', () => {
    expect(block(sectionCss, 'presetGrid')).toContain('grid-auto-rows: 1fr')
    const desc = block(sectionCss, 'presetDesc')
    expect(desc).toContain('-webkit-line-clamp: 2')
    expect(desc).toContain('min-height: 32px')
    expect(sectionCss).toMatch(/\.presetCard:hover:not\(:disabled\) \.presetPreview\s*\{[^}]*filter:/)
    expect(sectionCss).toMatch(/\.presetCardActive \.presetPreview\s*\{[^}]*filter:/)
  })
})
