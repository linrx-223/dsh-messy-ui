// @vitest-environment node
/**
 * 动效契约：弹簧缓动生成器与参考站时长预算。
 * 数值来自 LiquidGlass-Vue v0.4.1 的 engine.ts / search-motion.ts /
 * toast-motion.ts；任何改动都应先改参考值再改这里。
 */
import { describe, expect, it } from 'vitest'
import { MOTION, QUICK, SPRINGS, springEasing } from '../src/client/controls/glass/motion.ts'

describe('springEasing — 参考站弹簧数值转 CSS linear()', () => {
  it('按给定时长采样，并从 0 走到 1', () => {
    const curve = springEasing({ omega: 16, zeta: 0.6 }, 300)
    expect(curve.ms).toBe(300)
    expect(curve.easing.startsWith('linear(0')).toBe(true)
    expect(curve.easing.endsWith('1.0000)')).toBe(true)
  })

  it('临界阻尼不会产生 NaN（ζ=1 的分母保护）', () => {
    const curve = springEasing({ omega: Math.sqrt(545), zeta: 1 }, 250)
    expect(curve.easing).not.toContain('NaN')
    expect(curve.easing).toContain('linear(')
  })
})

describe('MOTION — 与参考站一致的时间预算', () => {
  it('弹层开 250ms / 关 200ms（search-motion 的 SEARCH_QUICK）', () => {
    expect(MOTION.popupOpen.ms).toBe(250)
    expect(MOTION.popupClose.ms).toBe(200)
  })

  it('分段高亮迁移与 Toast 进场', () => {
    expect(MOTION.slide.ms).toBe(420)
    expect(MOTION.toastIn.ms).toBe(600)
  })

  it('手风琴与输入框的曲线/时序', () => {
    expect(MOTION.morphMs).toBe(450)
    expect(MOTION.morphEase).toBe('cubic-bezier(.645,.045,.355,1)')
    expect(MOTION.dropletInMs).toBe(300)
    expect(MOTION.dropletOutMs).toBe(150)
    expect(MOTION.dropletDelayMs).toBe(150)
  })

  it('参考站弹簧表保持原值', () => {
    expect(SPRINGS.slide).toEqual({ omega: 14, zeta: 0.75 })
    expect(SPRINGS.press).toEqual({ omega: 16, zeta: 0.6 })
    expect(QUICK.open.zeta).toBe(1)
    expect(QUICK.close.zeta).toBe(1)
  })
})
