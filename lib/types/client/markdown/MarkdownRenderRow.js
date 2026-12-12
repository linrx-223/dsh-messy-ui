import { jsx as _jsx } from "react/jsx-runtime";
import { SettingsRow } from "../settings/SettingsRow.js";
import { DshSwitch } from "../controls/Switch.js";
/**
 * Render the Markdown-rendering toggle row.
 * @param props - composed Settings slot props.
 */
export function MarkdownRenderRow({ useMdRender, setRenderUserMarkdown, t }) {
    const scope = useMdRender((value) => value);
    const enabled = scope?.value?.renderUserMarkdown ?? false;
    const translator = t;
    return (_jsx(SettingsRow, { title: translator('renderTitle'), desc: translator('renderDesc'), children: _jsx(DshSwitch, { checked: enabled, onChange: setRenderUserMarkdown, label: translator('renderTitle') }) }));
}
//# sourceMappingURL=MarkdownRenderRow.js.map