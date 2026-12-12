/**
 * Appearance settings controller: a staged draft over the theme fields of the
 * ui-custom settings scope, projected into a snapshot store the section
 * renders. Values = the scope's resolved theme (user overrides over the
 * loader base); save writes changed fields, reset-all unsets them (reverting
 * to the loader defaults).
 *
 * Edits are rendered to the document as they happen — a preset click or a
 * slider drag must show its effect at once — without touching the scope: the
 * document then shows the draft, 保存 persists it, and 取消预览 re-applies the
 * saved values. Nothing is written until the user saves.
 */
import { type SnapshotStore } from '../snapshot-store.ts';
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client';
import type { HostObservable } from '@deepseek-ai/dsh-client-ui-slots';
import type { CustomThemeConfig } from '../config.ts';
import type { ThemeSection } from '../../shared.ts';
import { type ThemeOverlay } from '../theme-section.ts';
/** The theme fields the form edits. */
export type ThemeField = 'wallpaper' | 'glass' | 'accent' | 'autoAccent' | 'surfaceOpacity' | 'sidebarOpacity' | 'chatSurfaceOpacity' | 'inputOpacity' | 'codeBlockOpacity' | 'darkSurfaceOpacity' | 'gradient' | 'darkScrim' | 'fontFamily' | 'codeFontFamily' | 'fontScale' | 'scrollbarAccent' | 'vignette' | 'cornerRadius' | 'surfaceShadow' | 'focusGlow' | 'wallpaperTone' | 'darkAccent';
/** The parameter groups the appearance page shows as cards (each has a
 * "恢复本组默认" reset). */
export type ParamGroup = 'background' | 'color' | 'surface' | 'typography' | 'refine';
/** One user-saved preset ("另存为我的预设"). */
export interface MyPreset {
    id: string;
    name: string;
    config: Partial<CustomThemeConfig>;
}
/** The preset (shipped or user) the staged theme currently matches. */
export interface ActivePreset {
    kind: 'shipped' | 'my';
    id: string;
}
/** What the section renders. */
export interface AppearanceSettingsState {
    status: 'loading' | 'ready' | 'unavailable';
    writable: boolean;
    /** Effective theme values (settings over loader defaults). */
    values: ThemeSection;
    /** Staged draft the user is editing. */
    draft: ThemeSection;
    /** The draft as a full config — what the mini UI paints. */
    draftConfig: CustomThemeConfig;
    /**
     * The config the document shows right now: the draft while a preview is on,
     * the saved theme otherwise. The gallery's「当前」card is painted from it,
     * so the thumbnail, the badge and the interface can never disagree.
     */
    shown: CustomThemeConfig;
    dirty: boolean;
    saving: boolean;
    /** Non-null when the last write was rejected by the Host (the change was reverted). */
    error: 'write' | null;
    /** Whether the draft is currently rendered to the document (preview mode). */
    previewing: boolean;
    /** The user's own presets (parsed from the settings document). */
    myPresets: readonly MyPreset[];
    /** The preset (shipped or user) the theme on screen currently matches, framed in the gallery (null = none). */
    activePreset: ActivePreset | null;
    /**
     * The scope's resolved section as-is (theme fields AND the liquid-glass
     * material). The material block renders from this — the draft/values above
     * hold theme fields only.
     */
    section: ThemeSection | undefined;
}
/** The settings-section registration face. */
export interface AppearanceInjected {
    hooks: {
        appearance: HostObservable<AppearanceSettingsState>;
    };
    setField(field: ThemeField, value: string | number | boolean): void;
    /** Load a font pairing (ui + code stacks) into the draft. */
    applyFontPreset(id: string): void;
    /** Generate a harmonious random theme from the palette algorithm. */
    randomInspiration(): void;
    /** Reset one parameter group (background / color / …) to neutral defaults. */
    resetGroup(group: ParamGroup): void;
    /** Render the staged draft to the document without saving. */
    preview(): void;
    /** Load a shipped preset into the draft and preview it immediately. */
    applyPreset(id: string): void;
    /** Save the current draft as a user preset (name shown in the gallery). */
    saveMyPreset(name: string): void;
    /** Remove one user preset. */
    removeMyPreset(id: string): void;
    /** Load a user preset into the draft and preview it immediately. */
    applyMyPreset(id: string): void;
    /** Revert the document to the saved theme (leaves the draft intact). */
    cancelPreview(): void;
    save(): void;
    resetAll(): void;
    /** Persist one liquid-glass material field (material block of this page). */
    setLiquid(field: string, value: boolean | number): Promise<unknown> | void;
    /** Preview one liquid-glass material field without persisting it. */
    previewLiquid(field: string, value: boolean | number): void;
    /** Reset every liquid-glass material field to its default. */
    resetLiquid(): Promise<unknown> | void;
    /** Apply one liquid-glass material preset bundle. */
    applyLiquidPreset(presetId: string): Promise<unknown> | void;
}
/** Bridges the ui-custom settings scope onto the appearance form. */
export declare class AppearanceSettingsController {
    private readonly scope;
    private readonly defaults;
    private readonly onPreview;
    private readonly overlay;
    readonly store: SnapshotStore<AppearanceSettingsState>;
    private values;
    private draft;
    /** The saved theme and the draft as full configs (see AppearanceSettingsState.shown). */
    private valuesConfig;
    private draftConfig;
    private shown;
    /**
     * The scope's resolved section as last seen. It carries what the draft does
     * not — the liquid-glass material and the other non-theme settings — so a
     * draft rendered to the document keeps everything the saved theme has.
     */
    private savedSection;
    /** Whether the user staged a field edit; the draft follows the scope until then. */
    private touched;
    private saving;
    private previewing;
    /**
     * The gallery card the previewed theme was loaded from. Equality alone
     * cannot keep a card current: the first slider tick after a preset click
     * makes the theme equal to no preset, and the「当前」marker would vanish
     * exactly when the user starts tuning (see recomputeActivePreset).
     */
    private source;
    private error;
    /**
     * @param scope - the bound settings scope for the ui-custom namespace.
     * @param defaults - the normalized loader config (fallback for absent fields).
     * @param onPreview - applies a merged config to the document (preview/cancel).
     * @param overlay - what the loader layer pins regardless of the section.
     */
    constructor(scope: SettingsScope<ThemeSection>, defaults: CustomThemeConfig, onPreview: (config: CustomThemeConfig) => void, overlay?: ThemeOverlay);
    private sync;
    private dirty;
    private publish;
    /**
     * The preset (shipped or user) whose card is current — framed in the
     * gallery, painting the theme on screen. That is the preset the theme
     * equals outright; while a preview is on and the user has tuned the theme
     * past any preset, it is the card the theme was loaded from, which keeps
     * mirroring the draft (a slider tick must not blank the marker). Once the
     * preview is cancelled the document shows the saved theme again, so the
     * badge follows it (the draft stays staged, but it is no longer what the
     * user is looking at).
     */
    private recomputeActivePreset;
    /** The preset whose every theme field equals the section's, if there is one. */
    private matchingPreset;
    /** True when every theme field of the section equals the preset's. */
    private matchesPreset;
    /**
     * Render the staged draft to the document immediately and enter preview
     * mode on the first edit — editing a control must have a visible effect
     * without hunting for the 预览 button (保存 still owns persistence, and
     * 取消预览 restores the saved theme). The draft is layered over the saved
     * section: it holds theme fields only, so the liquid-glass material and the
     * other settings survive exactly as a scope write would leave them.
     */
    private applyDraftLive;
    /** Stage one field edit and render it live. */
    setField(field: ThemeField, value: string | number | boolean): void;
    /** Render the staged draft to the document WITHOUT saving (the scope is untouched). */
    preview(): void;
    /**
     * Load a preset config into the draft and render it at once. Shipped
     * presets are pure color-gradient themes and ship no wallpaper — the
     * gradient IS the background, so loading one clears the wallpaper instead
     * of letting it dilute the gradient (the saved wallpaper is untouched;
     * cancelPreview restores it, and the 壁纸 field re-adds it).
     * @param config - the preset's partial config.
     * @param source - the gallery card this config comes from (null = no card: a random inspiration).
     */
    private loadPresetConfig;
    /** Load a shipped preset into the draft and preview it immediately. */
    applyPreset(id: string): void;
    /** Save the current draft as a user preset (name shown in the gallery). */
    saveMyPreset(name: string): Promise<void>;
    /** Remove one user preset. */
    removeMyPreset(id: string): Promise<void>;
    /** Load a user preset into the draft and preview it immediately. */
    applyMyPreset(id: string): void;
    /** Load a font pairing (ui + code stacks) into the draft. */
    applyFontPreset(id: string): void;
    /** Generate a harmonious random theme from the palette algorithm and preview it. */
    randomInspiration(): void;
    /** Reset one parameter group to the neutral (stock) defaults. */
    resetGroup(group: ParamGroup): void;
    /** Revert the document to the saved theme (leaves the staged draft for further edits). */
    cancelPreview(): void;
    /** Restore every field to the loader defaults (unsets the user overrides). */
    resetAll(): Promise<void>;
    /** Write every changed field through the scope (live re-apply on publish). */
    save(): Promise<void>;
    /** Wire the controller: subscribe the scope and expose the form actions. */
    mount(): {
        dispose: () => void;
        actions: Pick<AppearanceInjected, 'setField' | 'applyFontPreset' | 'randomInspiration' | 'resetGroup' | 'preview' | 'applyPreset' | 'saveMyPreset' | 'removeMyPreset' | 'applyMyPreset' | 'cancelPreview' | 'save' | 'resetAll'>;
    };
}
//# sourceMappingURL=controller.d.ts.map