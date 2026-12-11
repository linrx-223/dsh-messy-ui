// @vitest-environment jsdom
/**
 * Audit verification — DOM behavior.
 * H4 (preset card is a real button; remove is a sibling; read-only lock),
 * H5/H7 (history strip hit area + aria + focus tooltip + relative time),
 * H8/M14 (usage tri-state + tab semantics/roving tabindex + bar labels),
 * H9 (modal semantics, initial focus, trap, close), M11 (key recorder).
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { createElement, type ReactElement } from 'react'

// The host primitives pull their own CSS modules; stub the two atoms these
// panels use so the DOM tests stay self-contained (no host package needed).
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  IconChevronDownOutlineRegular: () => null,
  Menu: () => null,
}))
import { KeyCapture } from '../src/client/settings/KeyCapture.tsx'
import { normalizeConfig } from '../src/client/config.ts'
import { AppearanceSection } from '../src/client/appearance/AppearanceSection.tsx'
import { UsagePanel } from '../src/client/usage/UsagePanel.tsx'
import { UsageOverlay } from '../src/client/usage/UsageOverlay.tsx'
import { HistoryStrip } from '../src/client/history/HistoryStrip.tsx'
import { usageOverlay } from '../src/client/usage-overlay.ts'

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const DICT: Record<string, string> = {
  hours: '{n}h ago',
  minutes: '{n}m ago',
  days: '{n}d ago',
  justNow: 'just now',
  date: '{m}/{d}',
}
const t = (key: string): string => DICT[key] ?? key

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
  usageOverlay.close()
})

describe('M11 — KeyCapture honors Tab/Esc/modifiers and announces recording', () => {
  it('does not swallow Tab, ignores modifier-only presses, records and cancels', () => {
    const recorded: string[] = []
    const view = mount(createElement(KeyCapture, {
      value: '',
      onChange: (spec: string) => recorded.push(spec),
      t: t as never,
    }))
    const button = view.querySelector('button')!
    act(() => { button.click() })
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(view.querySelector('[role="status"]')?.textContent).toContain('recording')

    const tabEvent = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    act(() => { window.dispatchEvent(tabEvent) })
    expect(tabEvent.defaultPrevented).toBe(false)

    const shiftEvent = new KeyboardEvent('keydown', { key: 'Shift', bubbles: true, cancelable: true })
    act(() => { window.dispatchEvent(shiftEvent) })
    expect(shiftEvent.defaultPrevented).toBe(false)
    expect(recorded).toHaveLength(0)

    const combo = new KeyboardEvent('keydown', { key: 'K', ctrlKey: true, bubbles: true, cancelable: true })
    act(() => { window.dispatchEvent(combo) })
    expect(combo.defaultPrevented).toBe(true)
    expect(recorded).toEqual(['Mod+k'])
    expect(button.getAttribute('aria-pressed')).toBe('false')

    act(() => { button.click() })
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    act(() => { window.dispatchEvent(escape) })
    expect(escape.defaultPrevented).toBe(true)
    expect(button.getAttribute('aria-pressed')).toBe('false')
  })
})

describe('H4 / H10 — preset cards are buttons; removal lives outside; read-only locks', () => {
  const stockTheme = normalizeConfig({ accent: '#4176e6' }, undefined)
  const baseState = {
    status: 'ready' as const,
    writable: true,
    values: { accent: '#4176e6' },
    draft: { accent: '#4176e6' },
    draftConfig: stockTheme,
    shown: stockTheme,
    dirty: false,
    saving: false,
    error: null as 'write' | null,
    previewing: false,
    myPresets: [{ id: 'mine', name: '我的外观', config: { accent: '#123456' } }],
    activePreset: null,
  }

  function renderSection(writable: boolean, state: typeof baseState, actions: Record<string, unknown>) {
    return mount(createElement(AppearanceSection, {
      t: t as never,
      useAppearance: ((sel: (value: unknown) => unknown) => sel(state)) as never,
      setField: () => {},
      applyFontPreset: () => {},
      randomInspiration: () => {},
      resetGroup: () => {},
      preview: () => {},
      applyPreset: () => {},
      saveMyPreset: () => {},
      removeMyPreset: () => {},
      applyMyPreset: () => {},
      cancelPreview: () => {},
      save: () => {},
      resetAll: () => {},
      renderSlot: () => null,
      close: () => {},
      ...actions,
    } as never))
  }

  it('renders the my-preset card as a <button> with the remove action as its sibling', () => {
    const view = renderSection(true, baseState, {})
    const card = [...view.querySelectorAll('button')].find(node => node.textContent?.includes('我的外观'))!
    expect(card).toBeDefined()
    expect(card.tagName).toBe('BUTTON')
    expect(card.querySelector('button')).toBeNull()
    expect(card.getAttribute('role')).toBeNull()
    const remove = view.querySelector('button[aria-label="removeMyPreset"]') as HTMLButtonElement
    expect(remove).not.toBeNull()
    expect(card.contains(remove)).toBe(false)
    expect(remove.parentElement?.tagName).toBe('DIV')
  })

  it('locks both the card and the remove action when the document is read-only', () => {
    const view = renderSection(false, { ...baseState, writable: false }, {})
    const card = [...view.querySelectorAll('button')].find(node => node.textContent?.includes('我的外观')) as HTMLButtonElement
    const remove = view.querySelector('button[aria-label="removeMyPreset"]') as HTMLButtonElement
    expect(card.disabled).toBe(true)
    expect(remove.disabled).toBe(true)
  })

  it('selects a my-preset through the button click and shows localized preset copy keys', () => {
    const applied: string[] = []
    const view = renderSection(true, baseState, { applyMyPreset: (id: string) => applied.push(id) })
    const card = [...view.querySelectorAll('button')].find(node => node.textContent?.includes('我的外观'))!
    act(() => { card.click() })
    expect(applied).toEqual(['mine'])
    expect(view.textContent).toContain('preset.ink-teal.name')
  })
})

describe('H8 / M14 — usage panel tri-state, tab semantics and bar labels', () => {
  const baseList = {
    ids: [],
    byId: {},
    current: undefined,
    phase: 'ready',
    subagentsByParent: {},
    jobsBySession: {},
    currentAddress: undefined,
  }
  const emptyList = { ...baseList }
  const withUsage = {
    ...baseList,
    ids: ['s1'],
    byId: {
      s1: {
        id: 's1', displayTitle: 'Session', running: false, blank: false, updatedAt: Date.now() - 60_000,
        projectionValues: { tokenUsage: { uncachedInputTokens: 12_000, outputTokens: 30, cacheReadTokens: 10, cacheWriteTokens: 0 } },
      },
    },
  }

  it('renders an aria-busy skeleton while the session list is pending', () => {
    const view = mount(createElement(UsagePanel, {
      useSessions: ((sel: (value: unknown) => unknown) => sel({ ...baseList, phase: 'pending' })) as never,
      t: t as never,
    }))
    expect(view.querySelector('[aria-busy="true"]')).not.toBeNull()
  })

  it('exposes tabs with aria-controls + roving tabindex and arrow-key selection', () => {
    const view = mount(createElement(UsagePanel, {
      useSessions: ((sel: (value: unknown) => unknown) => sel(emptyList)) as never,
      t: t as never,
    }))
    const tablist = view.querySelector('[role="tablist"]')!
    expect(tablist.getAttribute('aria-label')).toBe('rangeAria')
    const tabs = [...view.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    expect(tabs).toHaveLength(4)
    // The initial range is 'week' — the third tab.
    expect(tabs[2]!.getAttribute('aria-selected')).toBe('true')
    expect(tabs[2]!.tabIndex).toBe(0)
    expect(tabs[0]!.tabIndex).toBe(-1)
    const panel = view.querySelector('[role="tabpanel"]')!
    expect(tabs[2]!.getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[2]!.id)

    act(() => {
      tabs[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
    })
    const next = view.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1]!
    expect(next.getAttribute('aria-selected')).toBe('true')
    expect(next.tabIndex).toBe(0)
    expect(document.activeElement).toBe(next)
  })

  it('renders labeled bars and a top-session row for real data', () => {
    const view = mount(createElement(UsagePanel, {
      useSessions: ((sel: (value: unknown) => unknown) => sel(withUsage)) as never,
      t: t as never,
    }))
    const bars = [...view.querySelectorAll('[role="img"]')]
    expect(bars).toHaveLength(7)
    for (const bar of bars) expect(bar.getAttribute('aria-label')).toContain(':')
    expect(bars.some(bar => (bar.getAttribute('aria-label') ?? '').includes('K'))).toBe(true)
    expect(view.textContent).toContain('Session')
  })
})

describe('H5 / H7 — history strip hit area, labels, aria-current and focus tooltip', () => {
  const start = Date.now() - 3_600_000
  const chat = {
    order: ['k1'],
    nodes: new Map([['k1', {
      kind: 'user',
      data: { content: [{ type: 'text', text: 'Hello history strip' }] },
      location: { kind: 'turn', turn: { turn: 1 } },
    }]]),
    legacy: { turnTimings: new Map([[1, { startTime: start }]]) },
  }
  const sessionSnapshot = {
    chat,
    blank: false,
    openState: 'open',
    hasMore: false,
    loadingOlder: false,
  }
  const scopeSnapshot = (value: Record<string, unknown>) => ({ status: 'ready', value, writable: true })
  const hookFor = (value: Record<string, unknown>) => (sel: (snapshot: unknown) => unknown) => sel(scopeSnapshot(value))

  it('only the bars take the pointer, labels carry index + text, active bar has aria-current, focus opens the tooltip', () => {
    const anchor = document.createElement('div')
    anchor.setAttribute('data-chat-anchor-key', 'k1')
    document.body.appendChild(anchor)
    const view = mount(createElement(HistoryStrip, {
      useSession: ((sel: (snapshot: unknown) => unknown) => sel(sessionSnapshot)) as never,
      useHistoryLimit: hookFor({ historyLimit: 10, historyPosition: 'right', pinnedTurns: {} }) as never,
      useHistoryPosition: hookFor({ historyLimit: 10, historyPosition: 'right', pinnedTurns: {} }) as never,
      usePinnedTurns: hookFor({ historyLimit: 10, historyPosition: 'right', pinnedTurns: {} }) as never,
      loadOlder: () => {},
      sessionId: 's1',
      t: t as never,
    } as never))
    const strip = view.firstElementChild as HTMLElement
    const bar = view.querySelector('button')!
    expect(strip.className).toContain('strip')
    expect(bar.className).toContain('bar')
    expect(bar.getAttribute('aria-label')).toContain('1')
    expect(bar.getAttribute('aria-label')).toContain('Hello history strip')
    expect(bar.getAttribute('aria-current')).toBe('true')

    act(() => {
      bar.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    })
    const tooltip = document.querySelector('[role="tooltip"]')
    expect(tooltip).not.toBeNull()
    expect(tooltip!.textContent).toContain('Hello history strip')
    expect(tooltip!.textContent).toContain('1h ago')
  })
})

describe('H9 — usage overlay is a real modal with focus management', () => {
  const emptyList = {
    ids: [], byId: {}, current: undefined, phase: 'ready',
    subagentsByParent: {}, jobsBySession: {}, currentAddress: undefined,
  }

  it('sets aria-modal, focuses the panel, traps Tab and restores focus on close', () => {
    const opener = document.createElement('button')
    document.body.appendChild(opener)
    opener.focus()
    usageOverlay.toggle()
    const view = mount(createElement(UsageOverlay, {
      useSessions: ((sel: (value: unknown) => unknown) => sel(emptyList)) as never,
      useUsageVisible: ((sel: (value: boolean) => unknown) => sel(true)) as never,
      t: t as never,
    } as never))
    const panel = view.querySelector('[role="dialog"]') as HTMLElement
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(panel.tabIndex).toBe(-1)
    expect(document.activeElement).toBe(panel)

    const focusable = [...panel.querySelectorAll<HTMLElement>('button')]
    focusable[focusable.length - 1]!.focus()
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    })
    expect(document.activeElement).toBe(focusable[0])

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    })
    expect(usageOverlay.getSnapshot()).toBe(false)
    act(() => { root!.unmount() })
    root = null
    expect(document.activeElement).toBe(opener)
  })
})
