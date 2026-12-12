import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The 外观 settings section: theme preference (merged) + art customization form. */
import { memo, useCallback, useMemo, useState } from 'react';
import { harmonySwatches } from "../color.js";
import { DEFAULTS } from "../config.js";
import { cssSupports, presetPreviewVars, previewMaterialOf, themePreviewVars } from "../preset-preview.js";
import { PRESETS } from "../presets.js";
import { FONT_PRESETS } from "../font-presets.js";
import { AppearancePreview } from "./AppearancePreview.js";
import { AppearanceSelect } from "./AppearanceSelect.js";
import { LiquidGlassPanel } from "./LiquidGlassPanel.js";
import { DshSwitch } from "../controls/Switch.js";
import { GlassSlider } from "../controls/glass/GlassSlider.js";
import { GlassButton, GlassBadge, GlassCard, GlassInput, GlassSearch } from "../controls/glass/GlassPrimitives.js";
import css from './AppearanceSection.module.css';
const GLASS_OPTIONS = [
    { id: 'off', label: 'glass.off' },
    { id: 'light', label: 'glass.light' },
    { id: 'frosted', label: 'glass.frosted' },
    { id: 'mica', label: 'glass.mica' },
];
const SLIDERS = [
    { field: 'surfaceOpacity', label: 'surfaceOpacity' },
    { field: 'sidebarOpacity', label: 'sidebarOpacity' },
    { field: 'chatSurfaceOpacity', label: 'chatSurfaceOpacity' },
    { field: 'inputOpacity', label: 'inputOpacity' },
    { field: 'codeBlockOpacity', label: 'codeBlockOpacity' },
    { field: 'darkSurfaceOpacity', label: 'darkSurfaceOpacity' },
];
const TONE_OPTIONS = [
    { id: 'inherit', label: 'tone.inherit' },
    { id: 'soft', label: 'tone.soft' },
    { id: 'dim', label: 'tone.dim' },
    { id: 'bright', label: 'tone.bright' },
];
/** Shadow geometry multiplier for the gallery thumbnails (the real window is several times wider). */
const THUMB_SHADOW_SCALE = 0.25;
/** Label of the default glass level (an unknown level reads as the default one). */
const DEFAULT_GLASS_LABEL = GLASS_OPTIONS.find((option) => option.id === DEFAULTS.glass)?.label ?? 'glass.frosted';
/** Locale key of a preset's glass level. */
const glassLabelKey = (glass) => GLASS_OPTIONS.find((option) => option.id === glass)?.label ?? DEFAULT_GLASS_LABEL;
const previewStyleOf = (vars) => vars;
/** One parameter-group card with a "恢复本组默认" action. */
function GroupCard({ title, resetLabel, group, writable, onReset, children, }) {
    return (_jsxs(GlassCard, { className: css.card, children: [_jsxs("div", { className: css.groupHeader, children: [_jsx("h3", { className: css.cardTitle, children: title }), _jsx(GlassButton, { size: "sm", variant: "ghost", disabled: !writable, onClick: () => onReset(group), children: resetLabel })] }), children] }));
}
/**
 * One preset-card: a real button (keyboard Enter/Space) with an optional
 * remove action rendered as a sibling — never nested inside the button. The
 * thumbnail is a miniature of the real window: the strip is the wallpaper
 * under the frame (canvas → body surface → gradient → dark scrim → frame
 * fill), the inset window stacks the columns' translucent fills over it, so
 * lightness, hue, radius, shadow and accent read the same here as after the
 * click (see preset-preview.ts).
 * Memoized: a slider drag re-renders the section on every tick, and only the
 * card whose paint model changed needs to re-render.
 */
const PresetCard = memo(function PresetCard({ id, name, description, glassLabel, active, badge, disabled, previewStyle, onSelect, onRemove, removeLabel, }) {
    return (_jsxs("div", { className: css.presetItem, children: [_jsxs("button", { type: "button", className: `${css.presetCard}${active ? ` ${css.presetCardActive}` : ''}`, style: previewStyle, disabled: disabled, "aria-pressed": active, onClick: () => onSelect(id), children: [_jsx("span", { className: css.presetPreview, "aria-hidden": "true", children: _jsxs("span", { className: css.presetWindow, children: [_jsxs("span", { className: css.presetSide, children: [_jsx("span", { className: css.presetNavActive }), _jsx("span", { className: css.presetNavLine })] }), _jsxs("span", { className: css.presetMain, children: [_jsx("span", { className: css.presetText }), _jsx("span", { className: `${css.presetText} ${css.presetTextShort}` }), _jsx("span", { className: css.presetThumb }), _jsx("span", { className: css.presetComposer, children: _jsx("span", { className: css.presetSend }) })] })] }) }), _jsxs("span", { className: css.presetHeading, children: [_jsx("span", { className: css.presetName, children: name }), _jsx("span", { className: css.presetGlass, children: glassLabel })] }), active ? _jsx(GlassBadge, { accent: true, className: css.presetBadge, children: badge }) : null, description !== undefined ? _jsx("span", { className: css.presetDesc, children: description }) : null] }), onRemove !== undefined ? (_jsx("button", { type: "button", className: css.presetRemove, "aria-label": removeLabel, disabled: disabled, onClick: () => onRemove(id), children: "\u2715" })) : null] }));
});
/**
 * Render the appearance section content.
 * @param props - composed slot props + injected controller face.
 * @returns the section element tree.
 */
export function AppearanceSection({ t, useAppearance, setField, applyFontPreset, randomInspiration, resetGroup, preview, applyPreset, saveMyPreset, removeMyPreset, applyMyPreset, cancelPreview, save, resetAll, renderSlot, close, setLiquid, previewLiquid, resetLiquid, applyLiquidPreset, }) {
    const state = useAppearance((value) => value);
    const translator = t;
    const draft = state.draft;
    const [presetName, setPresetName] = useState('');
    const [presetQuery, setPresetQuery] = useState('');
    const num = (field, fallback) => typeof draft[field] === 'number' ? draft[field] : fallback;
    const str = (field, fallback) => typeof draft[field] === 'string' ? draft[field] : fallback;
    const bool = (field, fallback) => typeof draft[field] === 'boolean' ? draft[field] : fallback;
    // One-click harmony swatches derived from the current accent (Material-You
    // style); picking one applies it live without saving.
    const accent = str('accent', DEFAULTS.accent);
    const swatches = useMemo(() => harmonySwatches(accent), [accent]);
    // A preset click applies its config to the whole interface at once and
    // loads it into the form (the wallpaper clears so the gradient becomes the
    // base); save persists it, cancelPreview reverts — the same contract as any
    // manual edit.
    const handlePreset = useCallback((id) => { applyPreset(id); }, [applyPreset]);
    const handleMyPreset = useCallback((id) => { applyMyPreset(id); }, [applyMyPreset]);
    const handleRemoveMyPreset = useCallback((id) => { removeMyPreset(id); }, [removeMyPreset]);
    const handleSaveMyPreset = () => {
        saveMyPreset(presetName);
        setPresetName('');
    };
    // The 预览 button closes the settings dialog so the user sees the live draft
    // on the full app, with a floating bar (F2 returns to settings; 保存
    // persists, 取消预览 reverts).
    const handlePreview = () => {
        preview();
        close();
    };
    // Gallery thumbnails are painted in the material context the app runs in
    // (the liquid-glass material scales every surface alpha), so a card shows
    // exactly what clicking it yields. Only a change of that context — never a
    // slider tick — recomputes them.
    const alphaScale = previewMaterialOf(state.shown).alphaScale;
    const presetThumbs = useMemo(() => Object.fromEntries(PRESETS.map((preset) => [
        preset.id,
        previewStyleOf(presetPreviewVars(preset.config, { alphaScale }, THUMB_SHADOW_SCALE, cssSupports)),
    ])), [alphaScale]);
    const myThumbs = useMemo(() => Object.fromEntries(state.myPresets.map((preset) => [
        preset.id,
        previewStyleOf(presetPreviewVars(preset.config, { alphaScale }, THUMB_SHADOW_SCALE, cssSupports)),
    ])), [state.myPresets, alphaScale]);
    // The「当前」card paints the theme the document shows, never the factory
    // values — in the same material context, so its surfaces are the ones on screen.
    const activeStyle = useMemo(() => previewStyleOf(themePreviewVars(state.shown, {
        material: previewMaterialOf(state.shown), shadowScale: THUMB_SHADOW_SCALE, supports: cssSupports,
    })), [state.shown]);
    // Preset gallery search: filter shipped + personal presets by name/desc.
    const presetMatches = useMemo(() => {
        const query = presetQuery.trim().toLowerCase();
        if (query === '')
            return { shipped: PRESETS, mine: state.myPresets };
        return {
            shipped: PRESETS.filter(preset => `${translator(preset.nameKey)} ${translator(preset.descriptionKey)}`.toLowerCase().includes(query)),
            mine: state.myPresets.filter(preset => preset.name.toLowerCase().includes(query)),
        };
    }, [presetQuery, state.myPresets, translator]);
    // Which font pairing the staged stacks currently match ('' = none).
    const fontPresetId = FONT_PRESETS.find((preset) => preset.uiFont === str('fontFamily', '') && preset.codeFont === str('codeFontFamily', ''))?.id ?? '__custom__';
    // Dropdown rows: translate each option table once per locale instead of on
    // every selector render (the four menus share the same shape).
    const toneOptionRows = useMemo(() => TONE_OPTIONS.map((option) => ({ id: option.id, label: translator(option.label) })), [translator]);
    const fontOptionRows = useMemo(() => [
        ...FONT_PRESETS.map((preset) => ({ id: preset.id, label: translator(preset.nameKey) })),
        { id: '__custom__', label: translator('fontCustom') },
    ], [translator]);
    // Saving (and read-only mode) locks every control so a write in flight can
    // never interleave with a new edit.
    const editable = state.writable && !state.saving;
    if (state.status === 'loading') {
        return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsxs("div", { className: css.skeleton, "aria-busy": "true", "aria-label": translator('loading'), children: [_jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow })] })] }));
    }
    if (state.status === 'unavailable') {
        return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsx("p", { className: css.intro, children: translator('unavailable') }), _jsx("p", { className: css.hint, children: translator('unavailableHint') })] }));
    }
    return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsx("p", { className: css.intro, children: translator('intro') }), state.error !== null ? (_jsx("p", { className: css.writeError, role: "alert", children: translator('writeFailed') })) : null, _jsx("div", { className: css.preference, children: renderSlot('settings.appearance.item', {}) }), _jsxs(GlassCard, { className: css.card, children: [_jsxs("div", { className: css.groupHeader, children: [_jsx("h3", { className: css.cardTitle, children: translator('previewTitle') }), _jsx(GlassButton, { size: "sm", variant: "quiet", disabled: !editable, onClick: randomInspiration, children: translator('randomInspiration') })] }), _jsx(AppearancePreview, { config: state.draftConfig, badgeLabel: translator('previewBadge') }), _jsx("p", { className: css.hint, children: translator('previewHint') })] }), _jsxs(GlassCard, { className: css.card, children: [_jsx("h3", { className: css.cardTitle, children: translator('presetTitle') }), _jsx("p", { className: css.hint, children: translator('presetHint') }), _jsx("div", { className: css.presetSearch, children: _jsx(GlassSearch, { value: presetQuery, placeholder: translator('searchPresets'), clearLabel: translator('clearInput'), "aria-label": translator('searchPresets'), onChange: (event) => setPresetQuery(event.target.value) }) }), presetMatches.shipped.length === 0 && presetMatches.mine.length === 0 ? (_jsx("p", { className: css.hint, children: translator('noPresetMatch') })) : null, _jsx("div", { className: css.presetGrid, children: presetMatches.shipped.map((preset) => {
                            const active = state.activePreset?.kind === 'shipped' && state.activePreset.id === preset.id;
                            return (_jsx(PresetCard, { id: preset.id, name: translator(preset.nameKey), description: translator(preset.descriptionKey), glassLabel: translator(glassLabelKey(preset.config.glass)), active: active, badge: translator('activePreset'), disabled: !editable, previewStyle: active ? activeStyle : presetThumbs[preset.id], onSelect: handlePreset }, preset.id));
                        }) }), _jsxs("div", { className: css.presetSaveRow, children: [_jsx(GlassInput, { type: "text", value: presetName, placeholder: translator('myPresetName'), disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setPresetName(event.target.value), onKeyDown: (event) => { if (event.key === 'Enter')
                                    handleSaveMyPreset(); } }), _jsx(GlassButton, { size: "sm", variant: "quiet", disabled: !editable || presetName.trim() === '', onClick: handleSaveMyPreset, children: translator('saveMyPreset') })] }), presetMatches.mine.length > 0 && (_jsx("div", { className: css.presetGrid, children: presetMatches.mine.map((preset) => {
                            const active = state.activePreset?.kind === 'my' && state.activePreset.id === preset.id;
                            return (_jsx(PresetCard, { id: preset.id, name: preset.name, glassLabel: translator(glassLabelKey(preset.config.glass)), active: active, badge: translator('activePreset'), disabled: !editable, previewStyle: active ? activeStyle : myThumbs[preset.id], onSelect: handleMyPreset, removeLabel: translator('removeMyPreset'), onRemove: handleRemoveMyPreset }, preset.id));
                        }) }))] }), _jsxs(GroupCard, { title: translator('groupBackground'), resetLabel: translator('groupReset'), group: "background", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-wallpaper", children: translator('wallpaper') }), _jsx(GlassInput, { id: "appearance-wallpaper", type: "text", value: str('wallpaper', ''), disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setField('wallpaper', event.target.value) }), _jsx("p", { className: css.hint, children: translator('wallpaperHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-gradient", children: translator('gradient') }), _jsx(GlassInput, { id: "appearance-gradient", type: "text", value: str('gradient', ''), disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setField('gradient', event.target.value) }), _jsx("p", { className: css.hint, children: translator('gradientHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-darkScrim", children: translator('darkScrim') }), _jsxs("span", { className: css.slider, children: [_jsx(GlassSlider, { id: "appearance-darkScrim", value: num('darkScrim', 0), min: 0, max: 100, disabled: !editable, showValue: false, ariaLabel: translator('darkScrim'), onChange: (next) => setField('darkScrim', next) }), _jsxs("span", { className: css.rangeValue, children: [num('darkScrim', 0), "%"] })] })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-wallpaperTone", children: translator('wallpaperTone') }), _jsx(AppearanceSelect, { id: "appearance-wallpaperTone", label: translator('wallpaperTone'), value: str('wallpaperTone', 'inherit'), disabled: !editable, options: toneOptionRows, onSelect: (value) => setField('wallpaperTone', value) })] })] }), _jsxs(GroupCard, { title: translator('groupColor'), resetLabel: translator('groupReset'), group: "color", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-accent", children: translator('accent') }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: "appearance-accent", className: css.color, type: "color", value: accent, disabled: !editable, onChange: (event) => setField('accent', event.target.value) }), _jsx(GlassInput, { type: "text", value: accent, disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setField('accent', event.target.value) })] })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, children: translator('accentPalette') }), _jsx("span", { className: css.swatches, children: swatches.map((color) => (_jsx("button", { type: "button", className: css.swatch, style: { background: color }, title: color, "aria-label": color, disabled: !editable, onClick: () => setField('accent', color) }, color))) }), _jsx("p", { className: css.hint, children: translator('accentPaletteHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("span", { className: css.label, children: translator('autoAccent') }), _jsx(DshSwitch, { checked: bool('autoAccent', false), disabled: !editable, onChange: (next) => setField('autoAccent', next), label: translator('autoAccent') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-darkAccent", children: translator('darkAccent') }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: "appearance-darkAccent", className: css.color, type: "color", value: str('darkAccent', '') || DEFAULTS.accent, disabled: !editable, onChange: (event) => setField('darkAccent', event.target.value) }), _jsx(GlassInput, { type: "text", value: str('darkAccent', ''), placeholder: translator('darkAccentPlaceholder'), disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setField('darkAccent', event.target.value) })] }), _jsx("p", { className: css.hint, children: translator('darkAccentHint') })] })] }), _jsx(GroupCard, { title: translator('groupSurface'), resetLabel: translator('groupReset'), group: "surface", writable: editable, onReset: resetGroup, children: SLIDERS.map((slider) => (_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: `appearance-${slider.field}`, children: translator(slider.label) }), _jsxs("span", { className: css.slider, children: [_jsx(GlassSlider, { id: `appearance-${slider.field}`, value: num(slider.field, 100), min: 0, max: 100, disabled: !editable, showValue: false, ariaLabel: translator(slider.label), onChange: (next) => setField(slider.field, next) }), _jsxs("span", { className: css.rangeValue, children: [num(slider.field, 100), "%"] })] })] }, slider.field))) }), _jsxs(GroupCard, { title: translator('groupTypography'), resetLabel: translator('groupReset'), group: "typography", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-fontPreset", children: translator('fontPreset') }), _jsx(AppearanceSelect, { id: "appearance-fontPreset", label: translator('fontPreset'), value: fontPresetId, disabled: !editable, options: fontOptionRows, onSelect: (id) => { if (id !== '__custom__')
                                    applyFontPreset(id); } }), _jsx("p", { className: css.hint, children: translator('fontPresetHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-font", children: translator('fontFamily') }), _jsx(GlassInput, { id: "appearance-font", type: "text", value: str('fontFamily', ''), disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setField('fontFamily', event.target.value) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-codeFont", children: translator('codeFontFamily') }), _jsx(GlassInput, { id: "appearance-codeFont", type: "text", value: str('codeFontFamily', ''), disabled: !editable, clearable: true, clearLabel: translator('clearInput'), onChange: (event) => setField('codeFontFamily', event.target.value) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-fontScale", children: translator('fontScale') }), _jsxs("span", { className: css.slider, children: [_jsx(GlassSlider, { id: "appearance-fontScale", value: num('fontScale', 1), min: 0.9, max: 1.1, step: 0.05, disabled: !editable, showValue: false, ariaLabel: translator('fontScale'), onChange: (next) => setField('fontScale', next) }), _jsxs("span", { className: css.rangeValue, children: ["\u00D7", num('fontScale', 1).toFixed(2)] })] }), _jsx("p", { className: css.hint, children: translator('fontScaleHint') })] })] }), _jsxs(GroupCard, { title: translator('refineTitle'), resetLabel: translator('groupReset'), group: "refine", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("span", { className: css.label, children: translator('focusGlow') }), _jsx(DshSwitch, { checked: str('focusGlow', 'inherit') === 'on', disabled: !editable, onChange: (next) => setField('focusGlow', next ? 'on' : 'inherit'), label: translator('focusGlow') })] }), ['scrollbarAccent', 'vignette'].map((field) => (_jsxs("div", { className: css.row, children: [_jsx("span", { className: css.label, children: translator(field) }), _jsx(DshSwitch, { checked: bool(field, false), disabled: !editable, onChange: (next) => setField(field, next), label: translator(field) })] }, field)))] }), _jsx(LiquidGlassPanel, { liquid: state.section, setLiquid: setLiquid, previewLiquid: previewLiquid, resetLiquid: resetLiquid, applyLiquidPreset: applyLiquidPreset, t: translator }), _jsxs("div", { className: css.footer, children: [state.dirty ? _jsx("span", { className: css.dirty, children: translator('dirty') }) : null, state.previewing ? _jsx("span", { className: css.previewing, children: translator('previewing') }) : null, _jsx(GlassButton, { variant: "ghost", size: "sm", disabled: !editable, onClick: resetAll, children: translator('reset') }), state.previewing ? (_jsx(GlassButton, { variant: "quiet", size: "sm", disabled: !editable, onClick: cancelPreview, children: translator('cancelPreview') })) : (_jsx(GlassButton, { variant: "quiet", size: "sm", disabled: !state.dirty || !state.writable || state.saving, onClick: handlePreview, children: translator('preview') })), _jsx(GlassButton, { variant: "primary", size: "sm", disabled: !state.dirty || !state.writable || state.saving, onClick: save, children: state.saving ? translator('saving') : translator('save') })] })] }));
}
//# sourceMappingURL=AppearanceSection.js.map