/**
 * 参考站动效常量（LiquidGlass-Vue v0.4.1，MIT）。
 *
 * 数值取自 upstream/engine.ts 的 SPRINGS / MENU / TEMPO_CSS，
 * search-motion.ts 的 SEARCH_QUICK / ARRIVE，
 * input-motion.ts 的 INPUT_SHAKE / ease，
 * accordion-motion.ts 的 MORPH，
 * toast-motion.ts 的 ARRIVE / LEAVE。
 *
 * CSS/WAAPI 里用 springEasing() 把 ω/ζ 转成 linear() 缓动与总时长，
 * 算法与参考站 input-motion.springCurve 一致（质量 1、48 段采样、千分之一收敛）。
 */

/** 一个弹簧：角频率 ω 与阻尼比 ζ。 */
export interface SpringSpec {
  omega: number
  zeta: number
}

/**
 * 把弹簧参数转成 Web Animations / CSS 可用的 `linear()` 缓动。
 * @param spec - ω（越大越快）与 ζ（<1 回弹，1 临界阻尼）。
 * @param ms - 可选的总时长；给出时按该时长采样（参考站为快速节奏写死的 250/200ms），
 *             否则按千分之一余量自动收敛。
 * @returns 总时长（ms）与 linear() 缓动字符串。
 */
export function springEasing({ omega, zeta }: SpringSpec, ms?: number): { ms: number; easing: string } {
  const safeOmega = Math.max(0.01, omega)
  const safeZeta = Math.min(1, Math.max(0.05, zeta))
  const damped = safeOmega * Math.sqrt(Math.max(1e-6, 1 - safeZeta * safeZeta))
  const left = (t: number): number =>
    Math.exp(-safeZeta * safeOmega * t)
    * (Math.cos(damped * t) + ((safeZeta * safeOmega) / damped) * Math.sin(damped * t))
  // 余量小于千分之一即视为停稳；给了 ms 就按它采样。
  const seconds = ms !== undefined
    ? ms / 1000
    : Math.log(1000 * Math.hypot(1, (safeZeta * safeOmega) / damped)) / (safeZeta * safeOmega)
  const steps = 48
  const points = Array.from({ length: steps + 1 }, (_, index) => (
    index === steps ? 1 : 1 - left((seconds * index) / steps)
  ).toFixed(4))
  return { ms: Math.round(seconds * 1000), easing: `linear(${points.join(', ')})` }
}

/** 参考站 engine.ts 的 SPRINGS（只保留我们 CSS 控件用得到的几项）。 */
export const SPRINGS = {
  press: { omega: 16, zeta: 0.6 },
  hoverX: { omega: 17, zeta: 0.42 },
  hoverY: { omega: 12, zeta: 0.34 },
  dropletOut: { omega: 5, zeta: 0.72 },
  dropletIn: { omega: 13, zeta: 0.7 },
  slide: { omega: 14, zeta: 0.75 },
} as const satisfies Record<string, SpringSpec>

/**
 * 参考站 search-motion.ts 的 SEARCH_QUICK：Emil Kowalski 的列表预算，
 * 临界阻尼下 250ms 内到位、200ms 内收起。
 * `stiffness` → ω = √stiffness；ζ = 1。
 */
export const QUICK = {
  open: { omega: Math.sqrt(545), zeta: 1 },
  close: { omega: Math.sqrt(841), zeta: 1 },
} as const satisfies Record<string, SpringSpec>

/** 参考站 toast-motion.ts 的 ARRIVE（质量 1、刚度 256、阻尼 19.2 → ω16 ζ0.6）。 */
export const TOAST_SPRING: SpringSpec = { omega: 16, zeta: 0.6 }

/** 预生成的弹簧缓动（模块加载时算一次）。 */
export const MOTION = {
  /** 弹层展开/收起：参考站 search-motion 注释给出的 250ms / 200ms 预算。 */
  popupOpen: springEasing(QUICK.open, 250),
  popupClose: springEasing(QUICK.close, 200),
  /** 分段控件高亮迁移：参考站 SPRINGS.slide（ω14 ζ0.75，带一点回弹）。 */
  slide: springEasing(SPRINGS.slide, 420),
  /** 按压回弹：参考站 SPRINGS.press。 */
  press: springEasing(SPRINGS.press, 260),
  /** Toast 进场：参考站 ARRIVE（CSS 里 --glass-toast-time 为 .6s）。 */
  toastIn: springEasing(TOAST_SPRING, 600),
  /** 参考站 TEMPO_CSS 的默认文本交换曲线。 */
  swap: 'cubic-bezier(.2,.8,.2,1)',
  /** 参考站 input-motion.ease（输入框液滴/布局过渡）。 */
  ease: 'cubic-bezier(.2,.8,.2,1)',
  /** 参考站 accordion-motion.MORPH。 */
  morphMs: 450,
  morphEase: 'cubic-bezier(.645,.045,.355,1)',
  /** 参考站 TravelLens 的高亮淡出。 */
  highlightFadeMs: 140,
  /** 列表行依次进场：160ms 淡入 + 每行 20ms 错峰。 */
  rowFadeMs: 160,
  rowStaggerMs: 20,
  /** 参考站 INPUT_SHAKE。 */
  shakeMs: 200,
  shakeSteps: [0, -2, 2, -2, 2, 0] as const,
  shakeEase: 'cubic-bezier(.42,0,1,1)',
  /** 输入框清空液滴：进场 300ms（延迟 150ms），退场 150ms，scale .4 / blur 6px。 */
  dropletInMs: 300,
  dropletOutMs: 150,
  dropletDelayMs: 150,
  dropletScale: 0.4,
  dropletBlur: 6,
  /** 参考站 search-motion.ts 的 arrive。 */
  searchArriveMs: 149,
  searchArriveScale: 1.1,
  searchArriveBlur: 4,
  searchArriveEase: 'cubic-bezier(.2,.9,.3,1.12)',
  /** 参考站 toast-motion.LEAVE。 */
  toastOutMs: 150,
  toastOutScale: 1.03,
  /** 参考站可点按钮的按压收缩（toast 操作按钮 active:scale-[0.97]）。 */
  pressScale: 0.97,
} as const
