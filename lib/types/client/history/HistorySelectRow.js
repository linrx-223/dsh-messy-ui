import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Shared General-settings selector row: the two history rows (position /
 * count) render through this one component, the shared SettingsRow shell and
 * one selector style. */
import { useState } from 'react';
import { IconChevronDownOutlineRegular, Menu } from '@deepseek-ai/dsh-client-ui-primitives';
import { SettingsRow } from "../settings/SettingsRow.js";
import css from '../settings/SettingsRow.module.css';
/**
 * Render one history selector row.
 * @param props - row copy + options + selection.
 * @returns the row element.
 */
export function HistorySelectRow({ title, desc, options, value, fallbackLabel, onSelect }) {
    const [open, setOpen] = useState(false);
    const selectedLabel = options.find(option => option.id === value)?.label ?? fallbackLabel;
    return (_jsx(SettingsRow, { title: title, desc: desc, children: _jsx(Menu, { open: open, onClose: () => { setOpen(false); }, items: options.map(option => ({ id: option.id, label: option.label })), selectedId: value, onSelect: (id) => {
                setOpen(false);
                onSelect(id);
            }, align: "end", portal: true, anchor: (_jsxs("button", { type: "button", className: css.selector, "aria-haspopup": "menu", "aria-expanded": open, onClick: () => { setOpen(current => !current); }, children: [selectedLabel, _jsx(IconChevronDownOutlineRegular, { className: css.chevron })] })) }) }));
}
//# sourceMappingURL=HistorySelectRow.js.map