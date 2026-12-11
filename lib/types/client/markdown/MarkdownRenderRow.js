import { jsx as _jsx } from "react/jsx-runtime";
import { SettingsRow } from "../settings/SettingsRow.js";
import css from '../settings/SettingsRow.module.css';
/**
 * Render the Markdown-rendering toggle row.
 * @param props - composed Settings slot props.
 */
export function MarkdownRenderRow({ useMdRender, setRenderUserMarkdown, t }) {
    const scope = useMdRender((value) => value);
    const enabled = scope?.value?.renderUserMarkdown ?? false;
    const translator = t;
    return (_jsx(SettingsRow, { title: translator('renderTitle'), desc: translator('renderDesc'), children: _jsx("label", { className: css.switch, children: _jsx("input", { type: "checkbox", className: css.checkbox, "aria-label": translator('renderTitle'), checked: enabled, onChange: (event) => setRenderUserMarkdown(event.target.checked) }) }) }));
}
//# sourceMappingURL=MarkdownRenderRow.js.map