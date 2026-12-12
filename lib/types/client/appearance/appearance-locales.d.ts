/** Locale dictionaries for the appearance settings section (主题定制 + 外观偏好). */
/** Dictionary namespace owned by the appearance surface. */
export declare const APPEARANCE_NS = "ui-custom.appearance";
/** All appearance copy keys. */
export type AppearanceKey = 'nav' | 'title' | 'intro' | 'save' | 'saving' | 'reset' | 'dirty' | 'unavailable' | 'unavailableHint' | 'clearInput' | 'preview' | 'previewing' | 'cancelPreview' | 'wallpaper' | 'wallpaperHint' | 'glass.off' | 'glass.light' | 'glass.frosted' | 'glass.mica' | 'accent' | 'accentPalette' | 'accentPaletteHint' | 'autoAccent' | 'surfaceOpacity' | 'sidebarOpacity' | 'chatSurfaceOpacity' | 'inputOpacity' | 'codeBlockOpacity' | 'darkSurfaceOpacity' | 'gradient' | 'gradientHint' | 'darkScrim' | 'fontFamily' | 'codeFontFamily' | 'fontScale' | 'fontScaleHint' | 'scrollbarAccent' | 'vignette' | 'refineTitle' | 'wallpaperTone' | 'tone.inherit' | 'tone.soft' | 'tone.dim' | 'tone.bright' | 'darkAccent' | 'darkAccentHint' | 'darkAccentPlaceholder' | 'focusGlow' | 'presetTitle' | 'presetHint' | 'myPresetName' | 'saveMyPreset' | 'removeMyPreset' | 'searchPresets' | 'noPresetMatch' | 'activePreset' | 'previewBadge' | 'writeFailed' | 'loading' | 'preset.ink-teal.name' | 'preset.ink-teal.desc' | 'preset.ink-blue.name' | 'preset.ink-blue.desc' | 'preset.dusty-rose.name' | 'preset.dusty-rose.desc' | 'preset.apricot-gold.name' | 'preset.apricot-gold.desc' | 'preset.mist-gray.name' | 'preset.mist-gray.desc' | 'preset.ink-violet.name' | 'preset.ink-violet.desc' | 'font.default.name' | 'font.default.desc' | 'font.harmony.name' | 'font.harmony.desc' | 'font.misans.name' | 'font.misans.desc' | 'font.lxgw.name' | 'font.lxgw.desc' | 'font.source-han.name' | 'font.source-han.desc' | 'previewTitle' | 'previewHint' | 'randomInspiration' | 'groupBackground' | 'groupColor' | 'groupSurface' | 'groupTypography' | 'groupReset' | 'fontPreset' | 'fontPresetHint' | 'fontCustom' | 'previewingBar' | LiquidGlassKey;
/** Copy owned by the liquid-glass block (rendered at the end of this section). */
export type LiquidGlassKey = 'lgTitle' | 'lgIntro' | 'lgToggleTitle' | 'lgToggleDesc' | 'lgPresetTitle' | 'lgPresetDesc' | 'lgPresetClear' | 'lgPresetClearDesc' | 'lgPresetFrosted' | 'lgPresetFrostedDesc' | 'lgPresetThick' | 'lgPresetThickDesc' | 'lgSurfacesTitle' | 'lgSurfacesDesc' | 'lgSurface_dialog' | 'lgSurface_menu' | 'lgSurface_composer' | 'lgSurface_sidebar' | 'lgSurface_header' | 'lgSurface_code' | 'lgResetTitle' | 'lgResetDesc' | 'lgReset' | 'lgNote' | 'lgBaseTitle' | 'lgBaseDesc' | 'lgFillTitle' | 'lgFillDesc' | 'lgBlurTitle' | 'lgBlurDesc' | 'lgSatTitle' | 'lgSatDesc' | 'lgBrightTitle' | 'lgBrightDesc' | 'lgRhTitle' | 'lgRhDesc' | 'lgRaTitle' | 'lgRaDesc' | 'lgDispTitle' | 'lgDispDesc' | 'lgDepthTitle' | 'lgDepthDesc' | 'lgRimTitle' | 'lgRimDesc' | 'lgSheenTitle' | 'lgSheenDesc' | 'lgSpeedTitle' | 'lgSpeedDesc' | 'lgRadiusTitle' | 'lgRadiusDesc' | 'lgShadowTitle' | 'lgShadowDesc' | 'lgSaveFailed' | 'lgGroupMaterial' | 'lgGroupEdge' | 'lgGroupLight';
/** Simplified Chinese copy. */
export declare const zh: Record<AppearanceKey, string>;
/** English copy. */
export declare const en: Record<AppearanceKey, string>;
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The appearance section copy. */
        appearance: AppearanceKey;
        /** The registered (collision-free) namespace string. */
        'ui-custom.appearance': AppearanceKey;
    }
}
//# sourceMappingURL=appearance-locales.d.ts.map