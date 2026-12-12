declare const BOX_SIZES: {
    readonly sm: 18;
    readonly md: 22;
    readonly lg: 28;
};
export interface GlassCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    description?: string;
    shape?: 'rounded' | 'circle';
    size?: keyof typeof BOX_SIZES;
    disabled?: boolean;
    color?: string;
    className?: string;
}
/**
 * Render one reference glass checkbox.
 * @param props - state, change callback and shape.
 * @returns the checkbox button.
 */
export declare function GlassCheckbox({ checked, onChange, label, description, shape, size, disabled, color, className, }: GlassCheckboxProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=GlassCheckbox.d.ts.map