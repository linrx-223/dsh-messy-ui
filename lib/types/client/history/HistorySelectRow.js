import { jsx as _jsx } from "react/jsx-runtime";
/** Shared General-settings selector row: the two history rows (position /
 * count) render through this one component, the shared SettingsRow shell and
 * one dropdown. */
import { SettingsRow } from "../settings/SettingsRow.js";
import { DshDropdown } from "../controls/Dropdown.js";
/**
 * Render one history selector row.
 * @param props - row copy + options + selection.
 * @returns the row element.
 */
export function HistorySelectRow({ title, desc, options, value, fallbackLabel, onSelect }) {
    return (_jsx(SettingsRow, { title: title, desc: desc, children: _jsx(DshDropdown, { label: title, value: value, placeholder: fallbackLabel, options: options, onChange: onSelect }) }));
}
//# sourceMappingURL=HistorySelectRow.js.map