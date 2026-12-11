/**
 * Mapping from the runtime theme section (settings scope) onto a normalized
 * CustomThemeConfig. Pure and testable: the section carries the settings
 * document's resolved values (user overrides layered over the loader base);
 * fields absent while loading/unavailable fall back to the loader config.
 */
import { type CustomThemeConfig } from './config.ts';
import type { ThemeSection } from '../shared.ts';
/** How the loader layer constrains the section overlay. */
export interface ThemeOverlay {
    /**
     * The loader layers set `wallpaperBlur` explicitly. That radius outranks
     * every glass level's default, so a section `glass` still changes the level
     * without silently rewriting the pinned radius.
     */
    pinnedBlur?: boolean;
}
/**
 * Merge a theme section over the normalized loader config.
 * @param normalized - the loader-layer normalized config (fallback).
 * @param section - the settings scope's resolved theme section.
 * @param overlay - what the loader layer pins regardless of the section.
 * @returns the effective config the applier should render.
 */
export declare function configFromThemeSection(normalized: CustomThemeConfig, section: ThemeSection | undefined, overlay?: ThemeOverlay): CustomThemeConfig;
//# sourceMappingURL=theme-section.d.ts.map