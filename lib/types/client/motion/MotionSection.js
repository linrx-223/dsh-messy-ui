import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { DEFAULT_MOTION_STYLE, DEFAULT_NEW_CHAT_MOTION_STYLE, DEFAULT_SIDEBAR_MOTION_STYLE, MOTION_PRESETS, isMotionStyle, isNewChatMotionStyle, isSidebarMotionStyle, } from "../../shared.js";
import { DshDropdown } from "../controls/Dropdown.js";
import { DshSwitch } from "../controls/Switch.js";
import { GlassButton } from "../controls/glass/GlassPrimitives.js";
import css from './MotionSection.module.css';
/** The selectable transcript styles, in display order (the default is the first). */
const STYLE_OPTIONS = [
    { id: 'fade-up', label: 'styleFadeUp' },
    { id: 'fade', label: 'styleFade' },
    { id: 'rise-scale', label: 'styleRiseScale' },
    { id: 'slide-in', label: 'styleSlideIn' },
    { id: 'blur-in', label: 'styleBlurIn' },
    { id: 'scale-in', label: 'styleScaleIn' },
];
/** The selectable sidebar styles, in display order (the default is the first). */
const SIDEBAR_OPTIONS = [
    { id: 'slide-left', label: 'styleSlideLeft' },
    { id: 'fade', label: 'styleFade' },
    { id: 'expand', label: 'styleExpand' },
    { id: 'slide-down', label: 'styleSlideDown' },
];
/** The selectable new-conversation styles (large-surface, gentle set). */
const NEW_CHAT_OPTIONS = [
    { id: 'reveal', label: 'styleReveal' },
    { id: 'fade', label: 'styleFade' },
    { id: 'bloom', label: 'styleBloom' },
    { id: 'zoom', label: 'styleZoom' },
];
/** Preset label + description locale keys, keyed by preset id (see MOTION_PRESETS). */
const PRESET_META = {
    fluid: { label: 'presetFluid', desc: 'presetFluidDesc' },
    elegant: { label: 'presetElegant', desc: 'presetElegantDesc' },
    minimal: { label: 'presetMinimal', desc: 'presetMinimalDesc' },
};
/** Whether a config bundle matches the section's current motion values. */
function matchesPreset(section, config) {
    return (section?.motionEnabled ?? true) === config.motionEnabled
        && (section?.motionStyle ?? DEFAULT_MOTION_STYLE) === config.motionStyle
        && (section?.sidebarMotionEnabled ?? true) === config.sidebarMotionEnabled
        && (section?.sidebarMotionStyle ?? DEFAULT_SIDEBAR_MOTION_STYLE) === config.sidebarMotionStyle
        && (section?.selectionMotionEnabled ?? true) === config.selectionMotionEnabled
        && (section?.newChatMotionEnabled ?? true) === config.newChatMotionEnabled
        && (section?.newChatMotionStyle ?? DEFAULT_NEW_CHAT_MOTION_STYLE) === config.newChatMotionStyle
        && (section?.settingsMotionEnabled ?? true) === config.settingsMotionEnabled;
}
/**
 * Render the motion settings section content.
 * @param props - composed Settings slot props.
 */
export function MotionSection({ useMotion, setMotionEnabled, setMotionStyle, setSidebarMotionEnabled, setSidebarMotionStyle, setSelectionMotionEnabled, setNewChatMotionEnabled, setNewChatMotionStyle, setSettingsMotionEnabled, applyMotionPreset, t, }) {
    const scope = useMotion((value) => value);
    const enabled = scope?.value?.motionEnabled ?? true;
    const sidebarEnabled = scope?.value?.sidebarMotionEnabled ?? true;
    const selectionEnabled = scope?.value?.selectionMotionEnabled ?? true;
    const newChatEnabled = scope?.value?.newChatMotionEnabled ?? true;
    const settingsEnabled = scope?.value?.settingsMotionEnabled ?? true;
    const newChatStyle = isNewChatMotionStyle(scope?.value?.newChatMotionStyle)
        ? scope.value.newChatMotionStyle
        : DEFAULT_NEW_CHAT_MOTION_STYLE;
    const style = isMotionStyle(scope?.value?.motionStyle) ? scope.value.motionStyle : DEFAULT_MOTION_STYLE;
    const sidebarStyle = isSidebarMotionStyle(scope?.value?.sidebarMotionStyle)
        ? scope.value.sidebarMotionStyle
        : DEFAULT_SIDEBAR_MOTION_STYLE;
    const translator = t;
    return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsx("p", { className: css.intro, children: translator('intro') }), _jsxs("div", { className: `${css.row} ${css.rowDivider}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('presetTitle') }), _jsx("div", { className: css.desc, children: translator('presetDesc') })] }), _jsx("div", { className: css.presets, role: "group", "aria-label": translator('presetTitle'), children: MOTION_PRESETS.map((preset) => {
                            const meta = PRESET_META[preset.id];
                            if (meta === undefined)
                                return null;
                            return (_jsx(GlassButton, { size: "sm", variant: matchesPreset(scope?.value, preset.config) ? 'primary' : 'quiet', "aria-pressed": matchesPreset(scope?.value, preset.config), title: translator(meta.desc), onClick: () => applyMotionPreset(preset.id), children: translator(meta.label) }, preset.id));
                        }) })] }), _jsxs("div", { className: `${css.row} ${css.rowDivider}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('toggleTitle') }), _jsx("div", { className: css.desc, children: translator('toggleDesc') })] }), _jsx(DshSwitch, { checked: enabled, onChange: setMotionEnabled, label: translator('toggleTitle') })] }), _jsxs("div", { className: `${css.row} ${enabled ? '' : css.rowDisabled}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('styleTitle') }), _jsx("div", { className: css.desc, children: translator('styleDesc') })] }), _jsx(DshDropdown, { label: translator('styleTitle'), value: style, options: STYLE_OPTIONS.map(option => ({ id: option.id, label: translator(option.label) })), disabled: !enabled, onChange: (id) => {
                            // Guard the Menu's free-form id before it lands in the settings doc.
                            if (isMotionStyle(id))
                                setMotionStyle(id);
                        } })] }), _jsxs("div", { className: `${css.row} ${css.rowDivider}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('sidebarToggleTitle') }), _jsx("div", { className: css.desc, children: translator('sidebarToggleDesc') })] }), _jsx(DshSwitch, { checked: sidebarEnabled, onChange: setSidebarMotionEnabled, label: translator('sidebarToggleTitle') })] }), _jsxs("div", { className: `${css.row} ${sidebarEnabled ? '' : css.rowDisabled}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('sidebarStyleTitle') }), _jsx("div", { className: css.desc, children: translator('sidebarStyleDesc') })] }), _jsx(DshDropdown, { label: translator('sidebarStyleTitle'), value: sidebarStyle, options: SIDEBAR_OPTIONS.map(option => ({ id: option.id, label: translator(option.label) })), disabled: !sidebarEnabled, onChange: (id) => {
                            // Guard the Menu's free-form id before it lands in the settings doc.
                            if (isSidebarMotionStyle(id))
                                setSidebarMotionStyle(id);
                        } })] }), _jsxs("div", { className: `${css.row} ${css.rowDivider}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('selectionToggleTitle') }), _jsx("div", { className: css.desc, children: translator('selectionToggleDesc') })] }), _jsx(DshSwitch, { checked: selectionEnabled, onChange: setSelectionMotionEnabled, label: translator('selectionToggleTitle') })] }), _jsxs("div", { className: `${css.row} ${css.rowDivider}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('newChatToggleTitle') }), _jsx("div", { className: css.desc, children: translator('newChatToggleDesc') })] }), _jsx(DshSwitch, { checked: newChatEnabled, onChange: setNewChatMotionEnabled, label: translator('newChatToggleTitle') })] }), _jsxs("div", { className: `${css.row} ${newChatEnabled ? '' : css.rowDisabled}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('newChatStyleTitle') }), _jsx("div", { className: css.desc, children: translator('newChatStyleDesc') })] }), _jsx(DshDropdown, { label: translator('newChatStyleTitle'), value: newChatStyle, options: NEW_CHAT_OPTIONS.map(option => ({ id: option.id, label: translator(option.label) })), disabled: !newChatEnabled, onChange: (id) => {
                            // Guard the Menu's free-form id before it lands in the settings doc.
                            if (isNewChatMotionStyle(id))
                                setNewChatMotionStyle(id);
                        } })] }), _jsxs("div", { className: `${css.row} ${css.rowDivider}`, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: translator('settingsToggleTitle') }), _jsx("div", { className: css.desc, children: translator('settingsToggleDesc') })] }), _jsx(DshSwitch, { checked: settingsEnabled, onChange: setSettingsMotionEnabled, label: translator('settingsToggleTitle') })] })] }));
}
//# sourceMappingURL=MotionSection.js.map