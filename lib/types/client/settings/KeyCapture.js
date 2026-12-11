import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * KeyCapture: a recorder button — click, press the combination, done. Uses
 * the same pure parser as the shortcut listener, so a recorded spec always
 * round-trips. Esc cancels; Tab keeps focus traversal; modifier-only presses
 * are ignored.
 */
import { useEffect, useRef, useState } from 'react';
import { specFromEvent } from "../shortcuts.js";
import css from './ShortcutsSection.module.css';
/** Modifier keys never form a combo on their own (the real key comes next). */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock']);
/**
 * Render the recorder button.
 * @param props - recorder props.
 * @returns the button element.
 */
export function KeyCapture({ value, onChange, t, disabled, id }) {
    const [recording, setRecording] = useState(false);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    useEffect(() => {
        if (!recording)
            return;
        const onKeyDown = (event) => {
            // Tab must keep moving focus — swallowing it would trap keyboard users
            // inside the recorder. Escape cancels the recording.
            if (event.key === 'Tab')
                return;
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setRecording(false);
                return;
            }
            if (MODIFIER_KEYS.has(event.key))
                return;
            event.preventDefault();
            event.stopPropagation();
            const spec = specFromEvent(event);
            if (spec !== null) {
                onChangeRef.current(spec);
                setRecording(false);
            }
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [recording]);
    return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", id: id, className: recording ? `${css.capture} ${css.captureRecording}` : css.capture, disabled: disabled, "aria-label": t('record'), "aria-pressed": recording, onClick: () => setRecording(true), children: recording ? t('comboHint') : (value === '' ? t('comboHint') : value) }), _jsx("span", { className: css.srOnly, role: "status", children: recording ? t('recording') : '' })] }));
}
//# sourceMappingURL=KeyCapture.js.map