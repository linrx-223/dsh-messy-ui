import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Settings-page dropdown in the reference GlassSelect shape: the glass trigger
 * pill expands its own glass option list (the site's GlassSelect popup)
 * instead of the host Menu. Placement, outside press, scroll/resize dismissal,
 * Escape, arrow keys and multi-select checkboxes all live in GlassSelect, so
 * this module is just the host-facing props contract.
 */
import { GlassSelect } from "./glass/GlassPrimitives.js";
/**
 * Render one dropdown.
 * @param props - current value(s), options and selection callbacks.
 * @returns the glass trigger wired to its glass option list.
 */
export function DshDropdown({ label, value, values, multiple = false, options, onChange, onToggle, placeholder = '', disabled = false, id, align = 'end', size = 'md', className, }) {
    return (_jsx(GlassSelect, { label: label, value: value, values: values, multiple: multiple, options: options, onChange: onChange, onToggle: onToggle, placeholder: placeholder, disabled: disabled, id: id, align: align, size: size, className: className }));
}
//# sourceMappingURL=Dropdown.js.map