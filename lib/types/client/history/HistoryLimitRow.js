import { jsx as _jsx } from "react/jsx-runtime";
import { DEFAULT_HISTORY_LIMIT, DEFAULT_HISTORY_POSITION } from "../../shared.js";
import { HistorySelectRow } from "./HistorySelectRow.js";
/** The selectable limits: 0 is the "all" sentinel. */
const OPTIONS = [
    { id: 5, label: 'limit5' },
    { id: 10, label: 'limit10' },
    { id: 20, label: 'limit20' },
    { id: 0, label: 'limitAll' },
];
/**
 * Render the history bar count selector. Hidden entirely while the strip is
 * turned off (historyPosition = 'off'); the hooks above stay ordered before
 * the conditional return.
 * @param props - composed Settings slot props.
 */
export function HistoryLimitRow({ useHistoryLimit, setHistoryLimit, t }) {
    const scope = useHistoryLimit(value => value);
    // The count selector only applies while the strip is visible.
    const position = scope?.value?.historyPosition ?? DEFAULT_HISTORY_POSITION;
    if (position === 'off')
        return null;
    const limit = scope?.value?.historyLimit ?? DEFAULT_HISTORY_LIMIT;
    const translator = t;
    return (_jsx(HistorySelectRow, { title: translator('limitTitle'), desc: translator('limitDesc'), options: OPTIONS.map(option => ({ id: String(option.id), label: translator(option.label) })), value: String(limit), 
        // A non-preset stored value shows as itself instead of pretending to be "全部".
        fallbackLabel: String(limit), onSelect: (id) => {
            const next = Number(id);
            if (Number.isFinite(next))
                setHistoryLimit(next);
        } }));
}
//# sourceMappingURL=HistoryLimitRow.js.map