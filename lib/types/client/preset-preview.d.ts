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
import { type CustomThemeConfig } from './config.ts';
/** One preview paint model, as CSS custom properties (consumed by the preview stylesheets). */
export type ThemePreviewVars = Readonly<Record<string, string>>;
/** How the liquid-glass material scales the theme's surface alphas while it is on. */
export interface PreviewMaterial {
    /** Multiplier applied to every surface opacity (1 = the material is off). */
    readonly alphaScale: number;
}
/** Knobs of one preview. */
export interface PreviewOptions {
    /** The material context the theme is painted in (see {@link previewMaterialOf}). */
    readonly material?: PreviewMaterial;
    /** Shadow geometry multiplier: 1 = the real interface, smaller = a thumbnail. */
    readonly shadowScale?: number;
    /** Whether the engine accepts a free-text knob's value (accent, gradient, wallpaper). */
    readonly supports?: PreviewSupport;
}
/** Value checks for free-text knobs, which can hold anything the user typed. */
export interface PreviewSupport {
    /** True when the value is a usable `<color>`. */
    color(value: string): boolean;
    /** True when the value is a usable `background-image` layer. */
    image(value: string): boolean;
}
/** The engine's own value checks; environments without CSS.supports trust every value. */
export declare const cssSupports: PreviewSupport;
/**
 * The material context a preview is painted in. While the liquid-glass
 * material owns the surfaces it scales the five surface alphas by the
 * remaining transparency (see alphaOf in liquid-glass.ts); a preview painted
 * without that scale would show more surface than the interface does.
 * @param config - the effective config the theme runs in (undefined = off).
 * @returns the alpha multiplier to paint with.
 */
export declare function previewMaterialOf(config: CustomThemeConfig | undefined): PreviewMaterial;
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
export declare function themePreviewVars(config: CustomThemeConfig, options?: PreviewOptions): ThemePreviewVars;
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
export declare function presetPreviewVars(preset: Partial<CustomThemeConfig>, material: PreviewMaterial, shadowScale: number, supports?: PreviewSupport): ThemePreviewVars;
//# sourceMappingURL=preset-preview.d.ts.map