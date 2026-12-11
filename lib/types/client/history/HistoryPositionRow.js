import { jsx as _jsx } from "react/jsx-runtime";
import { DEFAULT_HISTORY_POSITION, HISTORY_POSITIONS, } from "../../shared.js";
import { HistorySelectRow } from "./HistorySelectRow.js";
/** The selectable sides, in display order (the default is the middle one). */
const OPTIONS = [
    { id: 'left', label: 'positionLeft' },
    { id: 'right', label: 'positionRight' },
    { id: 'off', label: 'positionOff' },
];
/**
 * Render the history bar position selector.
 * @param props - composed Settings slot props.
 */
export function HistoryPositionRow({ useHistoryPosition, setHistoryPosition, t }) {
    const scope = useHistoryPosition(value => value);
    const position = scope?.value?.historyPosition ?? DEFAULT_HISTORY_POSITION;
    const translator = t;
    return (_jsx(HistorySelectRow, { title: translator('positionTitle'), desc: translator('positionDesc'), options: OPTIONS.map(option => ({ id: option.id, label: translator(option.label) })), value: position, 
        // A non-preset stored value shows as itself instead of "右侧".
        fallbackLabel: String(position), onSelect: (id) => {
            // Guard the Menu's free-form id before it lands in the settings doc.
            if (HISTORY_POSITIONS.includes(id))
                setHistoryPosition(id);
        } }));
}
//# sourceMappingURL=HistoryPositionRow.js.map