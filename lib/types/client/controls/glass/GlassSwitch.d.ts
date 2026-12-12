declare const HEIGHTS: {
    readonly sm: 22;
    readonly md: 28;
    readonly lg: 36;
};
export interface GlassSwitchProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    /** Visible label; leave empty when the row renders its own copy. */
    label?: string;
    /** Accessible name when no visible label is rendered. */
    ariaLabel?: string;
    /** Optional second line (the settings rows already render their own copy). */
    description?: string;
    disabled?: boolean;
    size?: keyof typeof HEIGHTS;
    /** Accent used by the filled track; defaults to the shell's accent. */
    color?: string;
    className?: string;
}
/**
 * Render one reference glass switch.
 * @param props - state, change callback, label and size.
 * @returns the switch button.
 */
export declare function GlassSwitch({ checked, onChange, label, ariaLabel, description, disabled, size, color, className, }: GlassSwitchProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=GlassSwitch.d.ts.map