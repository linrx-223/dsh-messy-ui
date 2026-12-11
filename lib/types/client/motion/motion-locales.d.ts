/** Copy for the 动效 (Motion) settings section. */
/** Dictionary namespace owned by the motion surface. */
export declare const MOTION_NS = "ui-custom.motion";
/** All motion section copy keys. */
export type MotionKey = 'nav' | 'title' | 'intro' | 'presetTitle' | 'presetDesc' | 'presetFluid' | 'presetFluidDesc' | 'presetElegant' | 'presetElegantDesc' | 'presetMinimal' | 'presetMinimalDesc' | 'toggleTitle' | 'toggleDesc' | 'styleTitle' | 'styleDesc' | 'styleFadeUp' | 'styleFade' | 'styleRiseScale' | 'styleSlideIn' | 'styleBlurIn' | 'styleScaleIn' | 'sidebarStyleTitle' | 'sidebarStyleDesc' | 'styleSlideLeft' | 'styleExpand' | 'styleSlideDown' | 'sidebarToggleTitle' | 'sidebarToggleDesc' | 'selectionToggleTitle' | 'selectionToggleDesc' | 'newChatToggleTitle' | 'newChatToggleDesc' | 'newChatStyleTitle' | 'newChatStyleDesc' | 'styleReveal' | 'styleBloom' | 'styleZoom' | 'settingsToggleTitle' | 'settingsToggleDesc' | 'lgTitle' | 'lgIntro' | 'lgToggleTitle' | 'lgToggleDesc' | 'lgPresetTitle' | 'lgPresetDesc' | 'lgPresetClear' | 'lgPresetClearDesc' | 'lgPresetFrosted' | 'lgPresetFrostedDesc' | 'lgPresetThick' | 'lgPresetThickDesc' | 'lgSurfacesTitle' | 'lgSurfacesDesc' | 'lgSurface_dialog' | 'lgSurface_menu' | 'lgSurface_composer' | 'lgSurface_sidebar' | 'lgSurface_header' | 'lgSurface_code' | 'lgResetTitle' | 'lgResetDesc' | 'lgReset' | 'lgNote' | 'lgBaseTitle' | 'lgBaseDesc' | 'lgFillTitle' | 'lgFillDesc' | 'lgBlurTitle' | 'lgBlurDesc' | 'lgSatTitle' | 'lgSatDesc' | 'lgBrightTitle' | 'lgBrightDesc' | 'lgRhTitle' | 'lgRhDesc' | 'lgRaTitle' | 'lgRaDesc' | 'lgDispTitle' | 'lgDispDesc' | 'lgDepthTitle' | 'lgDepthDesc' | 'lgRimTitle' | 'lgRimDesc' | 'lgSheenTitle' | 'lgSheenDesc' | 'lgSpeedTitle' | 'lgSpeedDesc' | 'lgRadiusTitle' | 'lgRadiusDesc' | 'lgShadowTitle' | 'lgShadowDesc' | 'lgSaveFailed' | 'lgGroupMaterial' | 'lgGroupEdge' | 'lgGroupLight';
/** Simplified Chinese copy. */
export declare const zh: Record<MotionKey, string>;
/** English copy. */
export declare const en: Record<MotionKey, string>;
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The motion settings-section copy. */
        motion: MotionKey;
        /** The registered (collision-free) namespace string. */
        'ui-custom.motion': MotionKey;
    }
}
//# sourceMappingURL=motion-locales.d.ts.map