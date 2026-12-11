import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { UsagePanel } from "./UsagePanel.js";
import css from './UsagePanel.module.css';
/**
 * Render the usage section content.
 * @param props - composed slot props + injected sessions hook.
 * @returns the section element tree.
 */
export function UsageSection({ t, useSessions }) {
    const translator = t;
    return (_jsxs(_Fragment, { children: [_jsx("p", { className: css.intro, children: translator('intro') }), _jsx(UsagePanel, { useSessions: useSessions, t: translator })] }));
}
//# sourceMappingURL=UsageSection.js.map