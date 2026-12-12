// @vitest-environment node
/**
 * Controls contract: the three ported switch appearances and the shared
 * dropdown / action menu stay structurally sound (the visual state itself is
 * verified against the running DSH window, see the handover doc).
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SWITCH_STYLE, SWITCH_STYLES, isSwitchStyle, normalizeSwitchStyle } from '../src/shared.ts'

const read = (rel: string): string => readFileSync(resolve(process.cwd(), rel), 'utf8')

const switchTsx = read('src/client/controls/Switch.tsx')
const glassSwitchTsx = read('src/client/controls/glass/GlassSwitch.tsx')
const glassControlsCss = read('src/client/controls/glass/GlassControls.module.css')
const dropdownTsx = read('src/client/controls/Dropdown.tsx')
const glassPrimitivesTsx = read('src/client/controls/glass/GlassPrimitives.tsx')
const actionMenuTsx = read('src/client/controls/ActionMenu.tsx')
const motionTsx = read('src/client/motion/MotionSection.tsx')
const schemaTs = read('src/index.ts')
const scopeTs = read('src/client/settings-scope.ts')

describe('switch appearance contract', () => {
  it('ships standard as the default, maps the legacy ink id and guards unknown ids', () => {
    expect(SWITCH_STYLES).toEqual(['standard', 'rocker', 'bloom'])
    expect(DEFAULT_SWITCH_STYLE).toBe('standard')
    expect(isSwitchStyle('rocker')).toBe(true)
    expect(isSwitchStyle('bloom')).toBe(true)
    expect(isSwitchStyle('ink')).toBe(false)
    expect(isSwitchStyle('native')).toBe(false)
    expect(isSwitchStyle(undefined)).toBe(false)
    expect(normalizeSwitchStyle('ink')).toBe('standard')
    expect(normalizeSwitchStyle('bloom')).toBe('bloom')
    expect(normalizeSwitchStyle('nope')).toBe('standard')
  })

  it('renders the reference glass switch with a real switch button', () => {
    expect(glassSwitchTsx).toContain('role="switch"')
    expect(glassSwitchTsx).toContain('aria-checked={checked}')
    expect(glassSwitchTsx).toContain('useGlassCanvas')
    expect(glassSwitchTsx).toContain('pressedLens')
    expect(glassSwitchTsx).toContain('frostCenter')
    expect(switchTsx).toContain('GlassSwitch')
    expect(glassControlsCss).toContain('prefers-reduced-motion: reduce')
  })

  it('keeps the reference track / knob geometry and the flick gesture', () => {
    expect(glassSwitchTsx).toContain('TRACK = { w: 137, h: 60 }')
    expect(glassSwitchTsx).toContain('KNOB = { w: 81, h: 51 }')
    expect(glassSwitchTsx).toContain('FLICK')
    expect(glassSwitchTsx).toContain('PRESS.omega')
    expect(glassControlsCss).toContain('switchFallback')
  })

  it('keeps the legacy appearance field loadable even though one switch renders', () => {
    expect(schemaTs).toContain("switchStyle: z.union([...SWITCH_STYLES, 'ink'])")
    expect(scopeTs).toContain('switchStyle: DEFAULT_SWITCH_STYLE')
    expect(motionTsx).not.toContain("switchStyleTitle")
  })
})

describe('dropdown + action menu contract', () => {
  it('exposes a labelled trigger and a glass option list', () => {
    // The trigger itself is the shared reference-glass select pill.
    expect(glassPrimitivesTsx).toContain('aria-haspopup="menu"')
    expect(glassPrimitivesTsx).toContain('aria-expanded={open}')
    // GlassSelect expands its own portaled glass list (the site's GlassSelect).
    expect(glassPrimitivesTsx).toContain('role="listbox"')
    expect(glassPrimitivesTsx).toContain('createPortal')
    expect(dropdownTsx).toContain('<GlassSelect')
    expect(dropdownTsx).toContain('onToggle={onToggle}')
  })

  it('renders checkboxes for the multi-select variant', () => {
    expect(glassPrimitivesTsx).toContain('selectPanelBoxOn')
    expect(glassPrimitivesTsx).toContain('aria-multiselectable')
  })

  it('renders description rows in the action menu', () => {
    expect(actionMenuTsx).toContain('item.description')
    expect(actionMenuTsx).toContain('<circle cx="3" cy="8" r="1.4" />')
    expect(actionMenuTsx).toContain('onSelect(id)')
  })
})
