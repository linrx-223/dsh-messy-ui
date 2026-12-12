// @vitest-environment jsdom
/**
 * GlassSelect / GlassSearch behaviour: the reference select expands its own
 * portaled glass listbox from the trigger (not the host Menu), supports
 * keyboard selection and multi-select, and the search field clears through
 * the glass droplet.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot, type Root } from 'react-dom/client'
import { createElement, type ReactElement } from 'react'
import { GlassSearch, GlassSelect } from '../src/client/controls/glass/GlassPrimitives.tsx'

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const options = [
  { id: 'a', label: '原样' },
  { id: 'b', label: '柔化' },
  { id: 'c', label: '压暗' },
]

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

const listbox = (): HTMLElement | null => document.querySelector<HTMLElement>('[role="listbox"]')

describe('GlassSelect — glass trigger expands its own option list', () => {
  it('opens a portaled listbox with one row per option', () => {
    const host = mount(createElement(GlassSelect, { label: '壁纸色调', value: 'a', options }))
    const trigger = host.querySelector('button')
    expect(trigger).not.toBeNull()
    expect(trigger!.getAttribute('aria-haspopup')).toBe('listbox')
    expect(trigger!.getAttribute('aria-expanded')).toBe('false')
    expect(listbox()).toBeNull()

    act(() => { trigger!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })

    expect(trigger!.getAttribute('aria-expanded')).toBe('true')
    const list = listbox()
    expect(list).not.toBeNull()
    expect(list!.getAttribute('aria-label')).toBe('壁纸色调')
    const rows = list!.querySelectorAll('[role="option"]')
    expect(rows.length).toBe(options.length)
    expect(rows[0]!.getAttribute('aria-selected')).toBe('true')
    expect(rows[1]!.getAttribute('aria-selected')).toBe('false')
  })

  it('moves with the arrow keys and picks with Enter', () => {
    const onChange = vi.fn()
    const host = mount(createElement(GlassSelect, { label: '壁纸色调', value: 'a', options, onChange }))
    act(() => { host.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })

    const list = listbox()!
    act(() => { list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })) })
    act(() => { list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) })

    expect(onChange).toHaveBeenCalledWith('b')
    expect(listbox()).toBeNull()
  })

  it('closes on Escape and returns focus to the trigger', () => {
    const host = mount(createElement(GlassSelect, { label: '壁纸色调', value: 'a', options }))
    const trigger = host.querySelector('button')!
    act(() => { trigger.dispatchEvent(new MouseEvent('click', { bubbles: true })) })

    act(() => { listbox()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(listbox()).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('keeps the list open and toggles rows in the multi-select variant', () => {
    const onToggle = vi.fn()
    const host = mount(createElement(GlassSelect, {
      label: '多选', multiple: true, values: ['a'], options, onToggle,
    }))
    act(() => { host.querySelector('button')!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })

    const list = listbox()!
    expect(list.getAttribute('aria-multiselectable')).toBe('true')
    const rows = list.querySelectorAll('[role="option"]')
    act(() => { rows[1]!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })

    expect(onToggle).toHaveBeenCalledWith('b')
    expect(listbox()).not.toBeNull()
  })
})

describe('GlassSearch — glass search field', () => {
  it('renders a real search input with a magnifier and clears via the droplet', () => {
    const onChange = vi.fn()
    const host = mount(createElement(GlassSearch, {
      value: 'ink', placeholder: '搜索预设', clearLabel: '清空', onChange,
    }))
    const input = host.querySelector('input')
    expect(input).not.toBeNull()
    expect(input!.getAttribute('type')).toBe('search')
    expect(host.querySelector('svg')).not.toBeNull()

    const clear = host.querySelector('button')
    expect(clear).not.toBeNull()
    expect(clear!.getAttribute('aria-label')).toBe('清空')
    expect(clear!.getAttribute('tabindex')).toBe('0')

    act(() => { clear!.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(onChange).toHaveBeenCalledTimes(1)
    const event = onChange.mock.calls[0]![0] as { target: { value: string } }
    expect(event.target.value).toBe('')
  })
})
