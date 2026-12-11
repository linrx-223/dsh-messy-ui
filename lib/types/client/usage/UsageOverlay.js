import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The shell.overlay entry: the usage panel popped by the shortcut (Mod+Alt+U). */
import { useEffect, useRef } from 'react';
import { usageOverlay } from "../usage-overlay.js";
import { UsagePanel } from "./UsagePanel.js";
import css from './UsageOverlay.module.css';
/** Focusable descendants of the panel (the modal's focus trap cycle). */
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
/**
 * Render the usage overlay (null while hidden; Esc / backdrop / close hides it).
 * @param props - composed slot props + injected hooks.
 * @returns the overlay element tree, or null.
 */
export function UsageOverlay({ t, useSessions, useUsageVisible }) {
    const visible = useUsageVisible((value) => value);
    const panelRef = useRef(null);
    // Modal focus contract: focus the panel on open, restore the previous
    // focus on close, and cycle Tab inside (no focus escape behind the mask).
    useEffect(() => {
        if (!visible)
            return;
        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        panelRef.current?.focus();
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                usageOverlay.close();
                return;
            }
            if (event.key !== 'Tab')
                return;
            const panel = panelRef.current;
            if (panel === null)
                return;
            const nodes = [...panel.querySelectorAll(FOCUSABLE)]
                .filter(node => !node.hasAttribute('disabled'));
            if (nodes.length === 0) {
                event.preventDefault();
                panel.focus();
                return;
            }
            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            previous?.focus?.();
        };
    }, [visible]);
    if (!visible)
        return null;
    const translator = t;
    return (_jsx("div", { className: css.backdrop, role: "presentation", onClick: () => usageOverlay.close(), children: _jsxs("div", { ref: panelRef, className: css.panel, role: "dialog", "aria-modal": "true", "aria-label": translator('title'), tabIndex: -1, onClick: (event) => event.stopPropagation(), children: [_jsxs("header", { className: css.header, children: [_jsx("h2", { className: css.title, children: translator('title') }), _jsx("button", { type: "button", className: css.close, "aria-label": translator('close'), onClick: () => usageOverlay.close(), children: "\u00D7" })] }), _jsx("div", { className: css.body, children: _jsx(UsagePanel, { useSessions: useSessions, t: translator }) })] }) }));
}
//# sourceMappingURL=UsageOverlay.js.map