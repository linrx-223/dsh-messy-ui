declare const HEIGHTS: {
    readonly sm: 8;
    readonly md: 12;
    readonly lg: 18;
    readonly xl: 26;
};
export interface GlassSliderProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Visible label above the track. Leave empty when the row renders its own. */
    label?: string;
    /** Accessible name when no visible label is rendered. */
    ariaLabel?: string;
    disabled?: boolean;
    size?: keyof typeof HEIGHTS;
    showValue?: boolean;
    /** Formats the readout; defaults to the rounded value. */
    formatValue?: (value: number) => string;
    color?: string;
    className?: string;
    id?: string;
}
/**
 * Render one reference glass slider.
 * @param props - value, bounds and change callback.
 * @returns the slider track and its readout.
 */
export declare function GlassSlider({ value, onChange, min, max, step, label, ariaLabel, disabled, size, showValue, formatValue, color, className, id, }: GlassSliderProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=GlassSlider.d.ts.map