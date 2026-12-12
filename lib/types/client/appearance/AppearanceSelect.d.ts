/** One selectable row. */
export interface AppearanceSelectOption {
    id: string;
    label: string;
}
/** Props for one appearance selector. */
export interface AppearanceSelectProps {
    /** Accessible name (the row's visible label). */
    label: string;
    /** Field id so the row's `<label for>` keeps naming the trigger. */
    id?: string;
    /** Current value; an id outside `options` renders a blank label like `<select>`. */
    value: string;
    options: readonly AppearanceSelectOption[];
    disabled?: boolean;
    onSelect: (id: string) => void;
}
/**
 * Render one selector: the glass trigger + its glass option list.
 * @param props - label, field id, current value, options and the selection callback.
 * @returns the selector.
 */
export declare function AppearanceSelect({ label, id, value, options, disabled, onSelect }: AppearanceSelectProps): import("react").JSX.Element;
//# sourceMappingURL=AppearanceSelect.d.ts.map