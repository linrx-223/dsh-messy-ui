import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Action dropdown in the Astryx style shown by UI Moments: a small trigger
 * opens a card of action rows, each with a leading icon, a title and an
 * optional one-line description. Rows are rendered through the host Menu, so
 * placement, outside-dismiss, Escape and the menu material stay host-owned.
 */
import { useState } from 'react';
import { Menu } from '@deepseek-ai/dsh-client-ui-primitives';
import css from './ActionMenu.module.css';
/**
 * Render an action trigger + its host menu.
 * @param props - rows, selection callback and trigger styling.
 * @returns the trigger wired to the menu card.
 */
export function DshActionMenu({ label, items, onSelect, align = 'end', disabled = false, text, className, }) {
    const [open, setOpen] = useState(false);
    const labelNode = (item) => (_jsxs("span", { className: css.action, children: [_jsx("span", { className: css.actionLabel, children: item.label }), item.description !== undefined ? _jsx("span", { className: css.actionDesc, children: item.description }) : null] }));
    return (_jsx(Menu, { open: open, onClose: () => { setOpen(false); }, items: items.map(item => ({
            id: item.id,
            label: labelNode(item),
            icon: item.icon,
            danger: item.danger,
            disabled: item.disabled,
        })), onSelect: (id) => {
            setOpen(false);
            onSelect(id);
        }, align: align, portal: true, className: className, anchor: (_jsxs("button", { type: "button", className: text === undefined ? `${css.trigger} ${css.iconOnly}` : css.trigger, "aria-label": label, "aria-haspopup": "menu", "aria-expanded": open, title: label, disabled: disabled, onClick: () => { setOpen(current => !current); }, children: [_jsx("span", { className: css.glyph, "aria-hidden": "true", children: _jsxs("svg", { viewBox: "0 0 16 16", children: [_jsx("circle", { cx: "3", cy: "8", r: "1.4" }), _jsx("circle", { cx: "8", cy: "8", r: "1.4" }), _jsx("circle", { cx: "13", cy: "8", r: "1.4" })] }) }), text !== undefined ? _jsx("span", { className: css.text, children: text }) : null] })) }));
}
//# sourceMappingURL=ActionMenu.js.map