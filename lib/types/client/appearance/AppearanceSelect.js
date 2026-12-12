import { jsx as _jsx } from "react/jsx-runtime";
/** Appearance-page selector: the native `<select>` replaced by the shared
 * reference GlassSelect — a glass trigger pill that expands its own glass
 * option list (no native OS popup, no host Menu chrome). */
import { GlassSelect } from "../controls/glass/GlassPrimitives.js";
import css from './AppearanceSection.module.css';
/**
 * Render one selector: the glass trigger + its glass option list.
 * @param props - label, field id, current value, options and the selection callback.
 * @returns the selector.
 */
export function AppearanceSelect({ label, id, value, options, disabled = false, onSelect }) {
    return (_jsx(GlassSelect, { id: id, label: label, value: value, options: options, disabled: disabled, onChange: onSelect, className: css.selectWide }));
}
//# sourceMappingURL=AppearanceSelect.js.map