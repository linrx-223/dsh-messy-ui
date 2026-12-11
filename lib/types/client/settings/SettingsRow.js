import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import css from './SettingsRow.module.css';
/**
 * Render one settings row.
 * @param props - row content.
 * @returns the row element.
 */
export function SettingsRow({ title, desc, children }) {
    return (_jsxs("div", { className: css.row, children: [_jsxs("div", { className: css.rowText, children: [_jsx("div", { className: css.title, children: title }), desc !== undefined ? _jsx("div", { className: css.desc, children: desc }) : null] }), children] }));
}
//# sourceMappingURL=SettingsRow.js.map