import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The 外观 settings section: theme preference (merged) + art customization form. */
import { memo, useCallback, useMemo, useState } from 'react';
import { harmonySwatches } from "../color.js";
import { DEFAULTS } from "../config.js";
import { cssSupports, presetPreviewVars, previewMaterialOf, themePreviewVars } from "../preset-preview.js";
import { PRESETS } from "../presets.js";
import { FONT_PRESETS } from "../font-presets.js";
import { AppearancePreview } from "./AppearancePreview.js";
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
const CORNER_RADIUS_OPTIONS = [
    { id: 'inherit', label: 'radius.inherit' },
    { id: 'sm', label: 'radius.sm' },
    { id: 'md', label: 'radius.md' },
    { id: 'lg', label: 'radius.lg' },
    { id: 'xl', label: 'radius.xl' },
];
const SHADOW_OPTIONS = [
    { id: 'inherit', label: 'shadow.inherit' },
    { id: 'none', label: 'shadow.none' },
    { id: 'soft', label: 'shadow.soft' },
    { id: 'medium', label: 'shadow.medium' },
    { id: 'strong', label: 'shadow.strong' },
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
    return (_jsxs("div", { className: css.card, children: [_jsxs("div", { className: css.groupHeader, children: [_jsx("h3", { className: css.cardTitle, children: title }), _jsx("button", { type: "button", className: css.groupReset, disabled: !writable, onClick: () => onReset(group), children: resetLabel })] }), children] }));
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
    return (_jsxs("div", { className: css.presetItem, children: [_jsxs("button", { type: "button", className: `${css.presetCard}${active ? ` ${css.presetCardActive}` : ''}`, style: previewStyle, disabled: disabled, "aria-pressed": active, onClick: () => onSelect(id), children: [_jsx("span", { className: css.presetPreview, "aria-hidden": "true", children: _jsxs("span", { className: css.presetWindow, children: [_jsxs("span", { className: css.presetSide, children: [_jsx("span", { className: css.presetNavActive }), _jsx("span", { className: css.presetNavLine })] }), _jsxs("span", { className: css.presetMain, children: [_jsx("span", { className: css.presetText }), _jsx("span", { className: `${css.presetText} ${css.presetTextShort}` }), _jsx("span", { className: css.presetThumb }), _jsx("span", { className: css.presetComposer, children: _jsx("span", { className: css.presetSend }) })] })] }) }), _jsxs("span", { className: css.presetHeading, children: [_jsx("span", { className: css.presetName, children: name }), _jsx("span", { className: css.presetGlass, children: glassLabel })] }), active ? _jsx("span", { className: css.presetBadge, children: badge }) : null, description !== undefined ? _jsx("span", { className: css.presetDesc, children: description }) : null] }), onRemove !== undefined ? (_jsx("button", { type: "button", className: css.presetRemove, "aria-label": removeLabel, disabled: disabled, onClick: () => onRemove(id), children: "\u2715" })) : null] }));
});
/**
 * Render the appearance section content.
 * @param props - composed slot props + injected controller face.
 * @returns the section element tree.
 */
export function AppearanceSection({ t, useAppearance, setField, applyFontPreset, randomInspiration, resetGroup, preview, applyPreset, saveMyPreset, removeMyPreset, applyMyPreset, cancelPreview, save, resetAll, renderSlot, close, }) {
    const state = useAppearance((value) => value);
    const translator = t;
    const draft = state.draft;
    const [presetName, setPresetName] = useState('');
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
    // Which font pairing the staged stacks currently match ('' = none).
    const fontPresetId = FONT_PRESETS.find((preset) => preset.uiFont === str('fontFamily', '') && preset.codeFont === str('codeFontFamily', ''))?.id ?? '__custom__';
    // Saving (and read-only mode) locks every control so a write in flight can
    // never interleave with a new edit.
    const editable = state.writable && !state.saving;
    if (state.status === 'loading') {
        return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsxs("div", { className: css.skeleton, "aria-busy": "true", "aria-label": translator('loading'), children: [_jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow })] })] }));
    }
    if (state.status === 'unavailable') {
        return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsx("p", { className: css.intro, children: translator('unavailable') }), _jsx("p", { className: css.hint, children: translator('unavailableHint') })] }));
    }
    return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsx("p", { className: css.intro, children: translator('intro') }), state.error !== null ? (_jsx("p", { className: css.writeError, role: "alert", children: translator('writeFailed') })) : null, _jsx("div", { className: css.preference, children: renderSlot('settings.appearance.item', {}) }), _jsxs("div", { className: css.card, children: [_jsxs("div", { className: css.groupHeader, children: [_jsx("h3", { className: css.cardTitle, children: translator('previewTitle') }), _jsx("button", { type: "button", className: css.inspire, disabled: !editable, onClick: randomInspiration, children: translator('randomInspiration') })] }), _jsx(AppearancePreview, { config: state.draftConfig, badgeLabel: translator('previewBadge') }), _jsx("p", { className: css.hint, children: translator('previewHint') })] }), _jsxs("div", { className: css.card, children: [_jsx("h3", { className: css.cardTitle, children: translator('presetTitle') }), _jsx("p", { className: css.hint, children: translator('presetHint') }), _jsx("div", { className: css.presetGrid, children: PRESETS.map((preset) => {
                            const active = state.activePreset?.kind === 'shipped' && state.activePreset.id === preset.id;
                            return (_jsx(PresetCard, { id: preset.id, name: translator(preset.nameKey), description: translator(preset.descriptionKey), glassLabel: translator(glassLabelKey(preset.config.glass)), active: active, badge: translator('activePreset'), disabled: !editable, previewStyle: active ? activeStyle : presetThumbs[preset.id], onSelect: handlePreset }, preset.id));
                        }) }), _jsxs("div", { className: css.presetSaveRow, children: [_jsx("input", { className: css.presetNameInput, type: "text", value: presetName, placeholder: translator('myPresetName'), disabled: !editable, onChange: (event) => setPresetName(event.target.value), onKeyDown: (event) => { if (event.key === 'Enter')
                                    handleSaveMyPreset(); } }), _jsx("button", { type: "button", className: css.presetSave, disabled: !editable || presetName.trim() === '', onClick: handleSaveMyPreset, children: translator('saveMyPreset') })] }), state.myPresets.length > 0 && (_jsx("div", { className: css.presetGrid, children: state.myPresets.map((preset) => {
                            const active = state.activePreset?.kind === 'my' && state.activePreset.id === preset.id;
                            return (_jsx(PresetCard, { id: preset.id, name: preset.name, glassLabel: translator(glassLabelKey(preset.config.glass)), active: active, badge: translator('activePreset'), disabled: !editable, previewStyle: active ? activeStyle : myThumbs[preset.id], onSelect: handleMyPreset, removeLabel: translator('removeMyPreset'), onRemove: handleRemoveMyPreset }, preset.id));
                        }) }))] }), _jsxs(GroupCard, { title: translator('groupBackground'), resetLabel: translator('groupReset'), group: "background", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-wallpaper", children: translator('wallpaper') }), _jsx("input", { id: "appearance-wallpaper", className: css.text, type: "text", value: str('wallpaper', ''), disabled: !editable, onChange: (event) => setField('wallpaper', event.target.value) }), _jsx("p", { className: css.hint, children: translator('wallpaperHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-glass", children: translator('glass') }), _jsx("select", { id: "appearance-glass", className: css.select, value: str('glass', 'frosted'), disabled: !editable, onChange: (event) => setField('glass', event.target.value), children: GLASS_OPTIONS.map((option) => (_jsx("option", { value: option.id, children: translator(option.label) }, option.id))) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-gradient", children: translator('gradient') }), _jsx("input", { id: "appearance-gradient", className: css.text, type: "text", value: str('gradient', ''), disabled: !editable, onChange: (event) => setField('gradient', event.target.value) }), _jsx("p", { className: css.hint, children: translator('gradientHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-darkScrim", children: translator('darkScrim') }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: "appearance-darkScrim", className: css.range, type: "range", min: 0, max: 100, value: num('darkScrim', 0), style: { ['--fill']: `${num('darkScrim', 0)}%` }, disabled: !editable, onChange: (event) => setField('darkScrim', Number(event.target.value)) }), _jsxs("span", { className: css.rangeValue, children: [num('darkScrim', 0), "%"] })] })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-wallpaperTone", children: translator('wallpaperTone') }), _jsx("select", { id: "appearance-wallpaperTone", className: css.select, value: str('wallpaperTone', 'inherit'), disabled: !editable, onChange: (event) => setField('wallpaperTone', event.target.value), children: TONE_OPTIONS.map((option) => (_jsx("option", { value: option.id, children: translator(option.label) }, option.id))) })] })] }), _jsxs(GroupCard, { title: translator('groupColor'), resetLabel: translator('groupReset'), group: "color", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-accent", children: translator('accent') }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: "appearance-accent", className: css.color, type: "color", value: accent, disabled: !editable, onChange: (event) => setField('accent', event.target.value) }), _jsx("input", { className: css.text, type: "text", value: accent, disabled: !editable, onChange: (event) => setField('accent', event.target.value) })] })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, children: translator('accentPalette') }), _jsx("span", { className: css.swatches, children: swatches.map((color) => (_jsx("button", { type: "button", className: css.swatch, style: { background: color }, title: color, "aria-label": color, disabled: !editable, onClick: () => setField('accent', color) }, color))) }), _jsx("p", { className: css.hint, children: translator('accentPaletteHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-autoAccent", children: translator('autoAccent') }), _jsx("span", { className: css.check, children: _jsx("input", { id: "appearance-autoAccent", className: css.checkbox, type: "checkbox", checked: bool('autoAccent', false), disabled: !editable, onChange: (event) => setField('autoAccent', event.target.checked) }) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-darkAccent", children: translator('darkAccent') }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: "appearance-darkAccent", className: css.color, type: "color", value: str('darkAccent', '') || DEFAULTS.accent, disabled: !editable, onChange: (event) => setField('darkAccent', event.target.value) }), _jsx("input", { className: css.text, type: "text", value: str('darkAccent', ''), placeholder: translator('darkAccentPlaceholder'), disabled: !editable, onChange: (event) => setField('darkAccent', event.target.value) })] }), _jsx("p", { className: css.hint, children: translator('darkAccentHint') })] })] }), _jsx(GroupCard, { title: translator('groupSurface'), resetLabel: translator('groupReset'), group: "surface", writable: editable, onReset: resetGroup, children: SLIDERS.map((slider) => (_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: `appearance-${slider.field}`, children: translator(slider.label) }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: `appearance-${slider.field}`, className: css.range, type: "range", min: 0, max: 100, value: num(slider.field, 100), style: { ['--fill']: `${num(slider.field, 100)}%` }, disabled: !editable, onChange: (event) => setField(slider.field, Number(event.target.value)) }), _jsxs("span", { className: css.rangeValue, children: [num(slider.field, 100), "%"] })] })] }, slider.field))) }), _jsxs(GroupCard, { title: translator('groupTypography'), resetLabel: translator('groupReset'), group: "typography", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-fontPreset", children: translator('fontPreset') }), _jsxs("select", { id: "appearance-fontPreset", className: css.select, value: fontPresetId, disabled: !editable, onChange: (event) => { if (event.target.value !== '__custom__')
                                    applyFontPreset(event.target.value); }, children: [FONT_PRESETS.map((preset) => (_jsx("option", { value: preset.id, children: translator(preset.nameKey) }, preset.id))), _jsx("option", { value: "__custom__", children: translator('fontCustom') })] }), _jsx("p", { className: css.hint, children: translator('fontPresetHint') })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-font", children: translator('fontFamily') }), _jsx("input", { id: "appearance-font", className: css.text, type: "text", value: str('fontFamily', ''), disabled: !editable, onChange: (event) => setField('fontFamily', event.target.value) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-codeFont", children: translator('codeFontFamily') }), _jsx("input", { id: "appearance-codeFont", className: css.text, type: "text", value: str('codeFontFamily', ''), disabled: !editable, onChange: (event) => setField('codeFontFamily', event.target.value) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-fontScale", children: translator('fontScale') }), _jsxs("span", { className: css.slider, children: [_jsx("input", { id: "appearance-fontScale", className: css.range, type: "range", min: 0.9, max: 1.1, step: 0.05, value: num('fontScale', 1), style: { ['--fill']: `${((num('fontScale', 1) - 0.9) / 0.2) * 100}%` }, disabled: !editable, onChange: (event) => setField('fontScale', Number(event.target.value)) }), _jsxs("span", { className: css.rangeValue, children: ["\u00D7", num('fontScale', 1).toFixed(2)] })] }), _jsx("p", { className: css.hint, children: translator('fontScaleHint') })] })] }), _jsxs(GroupCard, { title: translator('refineTitle'), resetLabel: translator('groupReset'), group: "refine", writable: editable, onReset: resetGroup, children: [_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-cornerRadius", children: translator('cornerRadius') }), _jsx("select", { id: "appearance-cornerRadius", className: css.select, value: str('cornerRadius', 'inherit'), disabled: !editable, onChange: (event) => setField('cornerRadius', event.target.value), children: CORNER_RADIUS_OPTIONS.map((option) => (_jsx("option", { value: option.id, children: translator(option.label) }, option.id))) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-surfaceShadow", children: translator('surfaceShadow') }), _jsx("select", { id: "appearance-surfaceShadow", className: css.select, value: str('surfaceShadow', 'inherit'), disabled: !editable, onChange: (event) => setField('surfaceShadow', event.target.value), children: SHADOW_OPTIONS.map((option) => (_jsx("option", { value: option.id, children: translator(option.label) }, option.id))) })] }), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "appearance-focusGlow", children: translator('focusGlow') }), _jsx("span", { className: css.check, children: _jsx("input", { id: "appearance-focusGlow", className: css.checkbox, type: "checkbox", checked: str('focusGlow', 'inherit') === 'on', disabled: !editable, onChange: (event) => setField('focusGlow', event.target.checked ? 'on' : 'inherit') }) })] }), ['scrollbarAccent', 'vignette'].map((field) => (_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: `appearance-${field}`, children: translator(field) }), _jsx("span", { className: css.check, children: _jsx("input", { id: `appearance-${field}`, className: css.checkbox, type: "checkbox", checked: bool(field, false), disabled: !editable, onChange: (event) => setField(field, event.target.checked) }) })] }, field)))] }), _jsxs("div", { className: css.footer, children: [state.dirty ? _jsx("span", { className: css.dirty, children: translator('dirty') }) : null, state.previewing ? _jsx("span", { className: css.previewing, children: translator('previewing') }) : null, _jsx("button", { type: "button", className: css.reset, disabled: !editable, onClick: resetAll, children: translator('reset') }), state.previewing ? (_jsx("button", { type: "button", className: css.cancel, disabled: !editable, onClick: cancelPreview, children: translator('cancelPreview') })) : (_jsx("button", { type: "button", className: css.preview, disabled: !state.dirty || !state.writable || state.saving, onClick: handlePreview, children: translator('preview') })), _jsx("button", { type: "button", className: css.save, disabled: !state.dirty || !state.writable || state.saving, onClick: save, children: state.saving ? translator('saving') : translator('save') })] })] }));
}
//# sourceMappingURL=AppearanceSection.js.map