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
    omega: number;
    zeta: number;
}
/**
 * 把弹簧参数转成 Web Animations / CSS 可用的 `linear()` 缓动。
 * @param spec - ω（越大越快）与 ζ（<1 回弹，1 临界阻尼）。
 * @param ms - 可选的总时长；给出时按该时长采样（参考站为快速节奏写死的 250/200ms），
 *             否则按千分之一余量自动收敛。
 * @returns 总时长（ms）与 linear() 缓动字符串。
 */
export declare function springEasing({ omega, zeta }: SpringSpec, ms?: number): {
    ms: number;
    easing: string;
};
/** 参考站 engine.ts 的 SPRINGS（只保留我们 CSS 控件用得到的几项）。 */
export declare const SPRINGS: {
    readonly press: {
        readonly omega: 16;
        readonly zeta: 0.6;
    };
    readonly hoverX: {
        readonly omega: 17;
        readonly zeta: 0.42;
    };
    readonly hoverY: {
        readonly omega: 12;
        readonly zeta: 0.34;
    };
    readonly dropletOut: {
        readonly omega: 5;
        readonly zeta: 0.72;
    };
    readonly dropletIn: {
        readonly omega: 13;
        readonly zeta: 0.7;
    };
    readonly slide: {
        readonly omega: 14;
        readonly zeta: 0.75;
    };
};
/**
 * 参考站 search-motion.ts 的 SEARCH_QUICK：Emil Kowalski 的列表预算，
 * 临界阻尼下 250ms 内到位、200ms 内收起。
 * `stiffness` → ω = √stiffness；ζ = 1。
 */
export declare const QUICK: {
    readonly open: {
        readonly omega: number;
        readonly zeta: 1;
    };
    readonly close: {
        readonly omega: number;
        readonly zeta: 1;
    };
};
/** 参考站 toast-motion.ts 的 ARRIVE（质量 1、刚度 256、阻尼 19.2 → ω16 ζ0.6）。 */
export declare const TOAST_SPRING: SpringSpec;
/** 预生成的弹簧缓动（模块加载时算一次）。 */
export declare const MOTION: {
    /** 弹层展开/收起：参考站 search-motion 注释给出的 250ms / 200ms 预算。 */
    readonly popupOpen: {
        ms: number;
        easing: string;
    };
    readonly popupClose: {
        ms: number;
        easing: string;
    };
    /** 分段控件高亮迁移：参考站 SPRINGS.slide（ω14 ζ0.75，带一点回弹）。 */
    readonly slide: {
        ms: number;
        easing: string;
    };
    /** 按压回弹：参考站 SPRINGS.press。 */
    readonly press: {
        ms: number;
        easing: string;
    };
    /** Toast 进场：参考站 ARRIVE（CSS 里 --glass-toast-time 为 .6s）。 */
    readonly toastIn: {
        ms: number;
        easing: string;
    };
    /** 参考站 TEMPO_CSS 的默认文本交换曲线。 */
    readonly swap: "cubic-bezier(.2,.8,.2,1)";
    /** 参考站 input-motion.ease（输入框液滴/布局过渡）。 */
    readonly ease: "cubic-bezier(.2,.8,.2,1)";
    /** 参考站 accordion-motion.MORPH。 */
    readonly morphMs: 450;
    readonly morphEase: "cubic-bezier(.645,.045,.355,1)";
    /** 参考站 TravelLens 的高亮淡出。 */
    readonly highlightFadeMs: 140;
    /** 列表行依次进场：160ms 淡入 + 每行 20ms 错峰。 */
    readonly rowFadeMs: 160;
    readonly rowStaggerMs: 20;
    /** 参考站 INPUT_SHAKE。 */
    readonly shakeMs: 200;
    readonly shakeSteps: readonly [0, -2, 2, -2, 2, 0];
    readonly shakeEase: "cubic-bezier(.42,0,1,1)";
    /** 输入框清空液滴：进场 300ms（延迟 150ms），退场 150ms，scale .4 / blur 6px。 */
    readonly dropletInMs: 300;
    readonly dropletOutMs: 150;
    readonly dropletDelayMs: 150;
    readonly dropletScale: 0.4;
    readonly dropletBlur: 6;
    /** 参考站 search-motion.ts 的 arrive。 */
    readonly searchArriveMs: 149;
    readonly searchArriveScale: 1.1;
    readonly searchArriveBlur: 4;
    readonly searchArriveEase: "cubic-bezier(.2,.9,.3,1.12)";
    /** 参考站 toast-motion.LEAVE。 */
    readonly toastOutMs: 150;
    readonly toastOutScale: 1.03;
    /** 参考站可点按钮的按压收缩（toast 操作按钮 active:scale-[0.97]）。 */
    readonly pressScale: 0.97;
};
//# sourceMappingURL=motion.d.ts.map