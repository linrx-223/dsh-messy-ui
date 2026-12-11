/**
 * Mapping from the runtime theme section (settings scope) onto a normalized
 * CustomThemeConfig. Pure and testable: the section carries the settings
 * document's resolved values (user overrides layered over the loader base);
 * fields absent while loading/unavailable fall back to the loader config.
 */
import { isCornerRadius, isFocusGlow, isSurfaceShadow, isWallpaperTone, resolveGlass, } from "./config.js";
import { LG_FIELDS, normalizeLiquidGlass } from "./liquid-glass/fields.js";
const GLASS_LEVELS = ['off', 'light', 'frosted', 'mica'];
const isGlassLevel = (value) => typeof value === 'string' && GLASS_LEVELS.includes(value);
/** The material fields the section actually carries (absent ones stay absent). */
function presentLiquidGlass(section) {
    const out = {};
    for (const field of LG_FIELDS) {
        const value = section[field];
        if (value !== undefined)
            out[field] = value;
    }
    return out;
}
/**
 * Merge a theme section over the normalized loader config.
 * @param normalized - the loader-layer normalized config (fallback).
 * @param section - the settings scope's resolved theme section.
 * @param overlay - what the loader layer pins regardless of the section.
 * @returns the effective config the applier should render.
 */
export function configFromThemeSection(normalized, section, overlay = {}) {
    if (section === undefined)
        return normalized;
    // darkSurfaceOpacity is the only optional CustomThemeConfig field; spread it
    // out so an explicit undefined never lands on an optional property
    // (exactOptionalPropertyTypes).
    const { darkSurfaceOpacity, ...rest } = normalized;
    // String knobs treat an empty section value as "no override" (falls back to
    // the loader layer): clearing wallpaper in the settings form must revert to
    // the loader wallpaper, never silently disable the whole theme.
    const stringField = (value, fallback) => value !== undefined && value !== '' ? value : fallback;
    const glass = isGlassLevel(section.glass) ? section.glass : normalized.glass;
    return {
        ...rest,
        // The blur radius follows the effective glass level (light 6 / frosted 14 /
        // mica 22) unless the loader layer pinned it explicitly.
        wallpaperBlur: resolveGlass({ glass, wallpaperBlur: overlay.pinnedBlur ? normalized.wallpaperBlur : undefined }).blur,
        glass,
        // The dark main surface defaults to the LIVE surfaceOpacity: absent an
        // explicit darkSurfaceOpacity override (see index.ts applyTheme dropping
        // it when the raw user layer does not carry it), dragging 表面不透明度
        // moves the dark background too.
        darkSurfaceOpacity: section.darkSurfaceOpacity ?? section.surfaceOpacity ?? darkSurfaceOpacity ?? 100,
        wallpaper: stringField(section.wallpaper, normalized.wallpaper),
        accent: stringField(section.accent, normalized.accent),
        autoAccent: section.autoAccent ?? normalized.autoAccent,
        surfaceOpacity: section.surfaceOpacity ?? normalized.surfaceOpacity,
        sidebarOpacity: section.sidebarOpacity ?? normalized.sidebarOpacity,
        chatSurfaceOpacity: section.chatSurfaceOpacity ?? normalized.chatSurfaceOpacity,
        inputOpacity: section.inputOpacity ?? normalized.inputOpacity,
        codeBlockOpacity: section.codeBlockOpacity ?? normalized.codeBlockOpacity,
        gradient: stringField(section.gradient, normalized.gradient),
        darkScrim: section.darkScrim ?? normalized.darkScrim,
        fontFamily: stringField(section.fontFamily, normalized.fontFamily),
        codeFontFamily: stringField(section.codeFontFamily, normalized.codeFontFamily),
        fontScale: section.fontScale ?? normalized.fontScale,
        scrollbarAccent: section.scrollbarAccent ?? normalized.scrollbarAccent,
        vignette: section.vignette ?? normalized.vignette,
        // Opt-in refinement knobs: invalid/absent section values fall back to the
        // loader layer (whose neutral 'inherit' keeps the stock look).
        cornerRadius: isCornerRadius(section.cornerRadius) ? section.cornerRadius : normalized.cornerRadius,
        surfaceShadow: isSurfaceShadow(section.surfaceShadow) ? section.surfaceShadow : normalized.surfaceShadow,
        focusGlow: isFocusGlow(section.focusGlow) ? section.focusGlow : normalized.focusGlow,
        wallpaperTone: isWallpaperTone(section.wallpaperTone) ? section.wallpaperTone : normalized.wallpaperTone,
        darkAccent: stringField(section.darkAccent, normalized.darkAccent),
        // Material knobs live in the same settings document as the theme fields.
        // A knob the section leaves absent falls back to the loader layer like
        // every other field: the appearance draft carries no material fields of
        // its own, and defaulting them switched the material off on the first edit.
        ...normalizeLiquidGlass({ ...normalized, ...presentLiquidGlass(section) }),
    };
}
//# sourceMappingURL=theme-section.js.map