/**
 * Liquid-glass material: field contract + defaults.
 *
 * Pure (no DOM, no React) so both the host schema defaults, the client
 * normalizer, the DOM applier and the settings panel share one source of
 * truth. Visual language ported from Kyant0/AndroidLiquidGlass: a rounded
 * glass body with blurred/saturated backdrop, edge refraction (SDF
 * displacement), chromatic dispersion, specular rim, moving sheen and a
 * depth darkening.
 */
/** Root attribute that gates the whole material. */
export declare const LG_FLAG = "data-dsu-lg";
/** Every surface that can take the material. `lens` marks the surfaces that
 * also get real edge refraction (they are static, so the per-element filter
 * cost is bounded); the others only get the layered CSS material. `layer`
 * paints the material on a z-index:-1 ::before layer instead of the element
 * itself — a `backdrop-filter` on the element becomes the containing block for
 * its `position: fixed` descendants (the sidebar's collapse toggle rides on
 * that and must stay viewport-fixed). */
export declare const LG_SURFACES: readonly [{
    readonly key: "dialog";
    readonly field: "liquidGlassSurfaceDialog";
    readonly sel: readonly ["[role=dialog]"];
    readonly pseudo: true;
    readonly lens: true;
    readonly defaultOn: true;
}, {
    readonly key: "menu";
    readonly field: "liquidGlassSurfaceMenu";
    readonly sel: readonly ["[role=menu]"];
    readonly pseudo: true;
    readonly lens: false;
    readonly defaultOn: true;
}, {
    readonly key: "composer";
    readonly field: "liquidGlassSurfaceComposer";
    readonly sel: readonly ["[class*='_composerSeat'] [class*='_card']"];
    readonly pseudo: true;
    readonly lens: true;
    readonly defaultOn: true;
}, {
    readonly key: "sidebar";
    readonly field: "liquidGlassSurfaceSidebar";
    readonly sel: readonly ["[class*='_sidebarCol']"];
    readonly pseudo: false;
    readonly lens: true;
    readonly defaultOn: false;
    readonly layer: true;
}, {
    readonly key: "header";
    readonly field: "liquidGlassSurfaceHeader";
    readonly sel: readonly ["[class*='_centerCol'] header"];
    readonly pseudo: false;
    readonly lens: true;
    readonly defaultOn: false;
}, {
    readonly key: "code";
    readonly field: "liquidGlassSurfaceCode";
    readonly sel: readonly ["[class*='_fenceSeat'] [class*='_block']"];
    readonly pseudo: false;
    readonly lens: false;
    readonly defaultOn: false;
}];
/** One selectable surface descriptor (see {@link LG_SURFACES}). */
export type LiquidGlassSurface = typeof LG_SURFACES[number];
/** One surface key ('dialog' | 'menu' | …). */
export type LiquidGlassSurfaceKey = LiquidGlassSurface['key'];
/** One surface settings field. */
export type LiquidGlassSurfaceField = LiquidGlassSurface['field'];
/** Numeric knobs: field → [min, max, fallback].
 * Fallbacks follow the reference library's `lens(12dp, 24dp)`, its
 * `blur(2dp) + saturate(1.5)` vibrancy and its absence of a brightness pass;
 * the band:displacement ratio of 1:2 is what compresses the edge. */
export declare const LG_NUMBERS: {
    readonly liquidGlassBase: readonly [0, 100, 0];
    readonly liquidGlassFill: readonly [0, 60, 10];
    readonly liquidGlassBlur: readonly [0, 60, 2];
    readonly liquidGlassSaturate: readonly [100, 300, 150];
    readonly liquidGlassBrightness: readonly [80, 140, 100];
    readonly liquidGlassRefractionHeight: readonly [0, 48, 12];
    readonly liquidGlassRefractionAmount: readonly [0, 40, 24];
    readonly liquidGlassDispersion: readonly [0, 10, 0];
    readonly liquidGlassRim: readonly [0, 100, 60];
    readonly liquidGlassSheen: readonly [0, 100, 0];
    readonly liquidGlassSheenSpeed: readonly [4, 30, 22];
    readonly liquidGlassRadius: readonly [8, 40, 24];
    readonly liquidGlassShadow: readonly [0, 100, 60];
};
/** One numeric material field (see {@link LG_NUMBERS}). */
export type LiquidGlassNumberField = keyof typeof LG_NUMBERS;
/** The full material configuration (normalized). */
export type LiquidGlassConfig = {
    liquidGlassEnabled: boolean;
    liquidGlassDepth: boolean;
} & {
    [K in LiquidGlassNumberField]: number;
} & {
    [K in LiquidGlassSurfaceField]: boolean;
};
/** Every settings field the material owns (drives reset + host preservation). */
export declare const LG_FIELDS: readonly (keyof LiquidGlassConfig)[];
/** Shipped material defaults (the master switch is off until the user opts in). */
export declare const LIQUID_GLASS_DEFAULTS: {
    readonly liquidGlassEnabled: false;
    readonly liquidGlassDepth: true;
    readonly liquidGlassBase: 0;
    readonly liquidGlassFill: 10;
    readonly liquidGlassBlur: 2;
    readonly liquidGlassSaturate: 150;
    readonly liquidGlassBrightness: 100;
    readonly liquidGlassRefractionHeight: 12;
    readonly liquidGlassRefractionAmount: 24;
    readonly liquidGlassDispersion: 0;
    readonly liquidGlassRim: 60;
    readonly liquidGlassSheen: 0;
    readonly liquidGlassSheenSpeed: 22;
    readonly liquidGlassRadius: 24;
    readonly liquidGlassShadow: 60;
    readonly liquidGlassSurfaceDialog: true;
    readonly liquidGlassSurfaceMenu: true;
    readonly liquidGlassSurfaceComposer: true;
    readonly liquidGlassSurfaceSidebar: false;
    readonly liquidGlassSurfaceHeader: false;
    readonly liquidGlassSurfaceCode: false;
};
/** Material presets: one click applies a coherent bundle. Every bundle keeps
 * the reference band:displacement ratio of 1:2 — a band wider than the
 * displacement is what turns the fold back into a smear. */
export declare const LG_PRESETS: readonly {
    id: string;
    values: Partial<LiquidGlassConfig>;
}[];
/**
 * Coerce/clamp every material field. Pure.
 * @param raw - any settings-shaped object (missing fields take the defaults).
 * @returns a normalized material config.
 */
export declare function normalizeLiquidGlass(raw: unknown): LiquidGlassConfig;
//# sourceMappingURL=fields.d.ts.map