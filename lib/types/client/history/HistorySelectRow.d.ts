/** One selectable option. */
export interface HistorySelectOption {
    id: string;
    label: string;
}
/** Props for one history selector row. */
export interface HistorySelectRowProps {
    title: string;
    desc: string;
    options: readonly HistorySelectOption[];
    /** Current value (may be a value outside the preset list). */
    value: string;
    /** Label shown when `value` has no matching option (non-preset config). */
    fallbackLabel: string;
    onSelect: (id: string) => void;
}
/**
 * Render one history selector row.
 * @param props - row copy + options + selection.
 * @returns the row element.
 */
export declare function HistorySelectRow({ title, desc, options, value, fallbackLabel, onSelect }: HistorySelectRowProps): import("react").JSX.Element;
//# sourceMappingURL=HistorySelectRow.d.ts.map