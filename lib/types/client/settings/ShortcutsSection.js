import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { KeyCapture } from "./KeyCapture.js";
import { DshDropdown } from "../controls/Dropdown.js";
import { GlassButton } from "../controls/glass/GlassPrimitives.js";
import css from './ShortcutsSection.module.css';
/** The rows, in display order. */
const ROWS = [
    { field: 'newConversation', label: 'newConversation' },
    { field: 'switchModel', label: 'switchModel' },
    { field: 'cycleThinking', label: 'cycleThinking' },
    { field: 'sendMessage', label: 'sendMessage' },
    { field: 'newline', label: 'newline' },
    { field: 'usagePanel', label: 'usagePanel' },
];
/**
 * Render the shortcuts section content.
 * @param props - composed slot props + injected controller face.
 */
export function ShortcutsSection({ t, useShortcuts, useWorkspaces, useModels, setDraft, save, resetField, setDefaultWorkspace, addModelShortcut, removeModelShortcut, setModelShortcutCombo, setModelShortcutTarget, usageAvailable, }) {
    const state = useShortcuts((value) => value);
    const workspaces = useWorkspaces((value) => value);
    const models = useModels((value) => value);
    const editable = state.writable && !state.saving;
    const items = workspaces?.items ?? [];
    // Cross-feature gate: the usage-panel binding only makes sense (and only
    // dispatches) when the usage feature is mounted too.
    const rows = ROWS.filter((row) => row.field !== 'usagePanel' || usageAvailable);
    return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: t('title') }), _jsx("p", { className: css.intro, children: t('intro') }), state.status === 'loading' ? (_jsxs("div", { className: css.skeleton, "aria-busy": "true", "aria-label": t('loading'), children: [_jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow })] })) : state.status === 'unavailable' ? (_jsxs("div", { className: css.unavailable, children: [_jsx("p", { children: t('unavailable') }), _jsx("p", { className: css.unavailableHint, children: t('unavailableHint') })] })) : (_jsxs("div", { className: css.rows, children: [state.error !== null ? _jsx("p", { className: css.writeError, role: "alert", children: t('saveFailed') }) : null, rows.map((row) => (_jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: `shortcut-${row.field}`, children: t(row.label) }), _jsx(KeyCapture, { id: `shortcut-${row.field}`, value: state.draft[row.field], onChange: (spec) => setDraft(row.field, spec), t: t, disabled: !editable }), _jsx(GlassButton, { size: "sm", variant: "ghost", disabled: !editable, onClick: () => resetField(row.field), children: t('reset') })] }, row.field))), _jsxs("div", { className: css.row, children: [_jsx("label", { className: css.label, htmlFor: "default-workspace", children: t('defaultWorkspaceTitle') }), _jsx(DshDropdown, { id: "default-workspace", label: t('defaultWorkspaceTitle'), value: state.draft.defaultWorkspace, options: [
                                    { id: '', label: t('defaultWorkspaceNone') },
                                    ...items.map(workspace => ({ id: workspace.workspaceId, label: workspace.title })),
                                ], disabled: !editable, onChange: setDefaultWorkspace })] }), _jsx("p", { className: css.rowDesc, children: t('defaultWorkspaceDesc') }), _jsxs("div", { className: css.modelBlock, children: [_jsx("div", { className: css.modelTitle, children: t('modelShortcutTitle') }), _jsx("p", { className: css.modelDesc, children: t('modelShortcutDesc') }), state.draft.modelShortcuts.length === 0 ? (_jsx("p", { className: css.modelEmpty, children: t('modelShortcutEmpty') })) : (_jsx("div", { className: css.modelList, children: state.draft.modelShortcuts.map((entry, index) => {
                                    return (_jsxs("div", { className: css.modelRow, children: [_jsx(KeyCapture, { id: `model-shortcut-${index}`, value: entry.combo, onChange: (spec) => setModelShortcutCombo(index, spec), t: t, disabled: !editable }), _jsx(DshDropdown, { label: t('modelShortcutPickTarget'), value: entry.provider === '' || entry.model === '' ? '' : `${entry.provider}:${entry.model}`, placeholder: t('modelShortcutPickTarget'), options: models.options.map(option => ({
                                                    id: `${option.provider}:${option.model}`,
                                                    label: option.label,
                                                })), disabled: !state.writable || models.options.length === 0, onChange: (id) => {
                                                    const separator = id.indexOf(':');
                                                    if (separator > 0) {
                                                        setModelShortcutTarget(index, id.slice(0, separator), id.slice(separator + 1));
                                                    }
                                                } }), _jsx(GlassButton, { size: "sm", variant: "ghost", iconOnly: true, "aria-label": t('modelShortcutRemove'), disabled: !editable, onClick: () => removeModelShortcut(index), children: "\u2715" })] }, index));
                                }) })), models.status === 'error' && _jsx("p", { className: css.modelDesc, children: t('modelCatalogUnavailable') }), models.status === 'ready' && models.options.length === 0 && _jsx("p", { className: css.modelDesc, children: t('modelCatalogEmpty') }), _jsx(GlassButton, { size: "sm", variant: "quiet", disabled: !editable, onClick: addModelShortcut, children: t('modelShortcutAdd') })] })] })), _jsxs("div", { className: css.footer, children: [state.dirty ? _jsx("span", { className: css.dirty, children: t('dirty') }) : null, _jsx(GlassButton, { variant: "primary", size: "sm", disabled: !state.dirty || !editable, onClick: save, children: state.saving ? t('saving') : t('save') })] })] }));
}
//# sourceMappingURL=ShortcutsSection.js.map