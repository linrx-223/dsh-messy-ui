import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The reference site's glass switch (LiquidGlass-Vue GlassSwitch.vue, MIT):
 * a 137×60 track with a 51-tall frosted knob that swells into a clear lens
 * while it travels. Drawn by the shared control runtime; the three legacy
 * appearances are superseded by this one control.
 */
import { useEffect, useRef } from 'react';
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, } from "../../liquid-glass/upstream/controls/glass/physics.js";
import { drawTrack, scaleOptics } from "../../liquid-glass/upstream/controls/glass/draw.js";
import { useGlassCanvas, useGlassTheme } from "./useGlassCanvas.js";
import css from './GlassControls.module.css';
/** Track and knob in design units (iOS proportions). */
const TRACK = { w: 137, h: 60 };
const KNOB = { w: 81, h: 51 };
const PAD = (TRACK.h - KNOB.h) / 2;
const MARGIN = { x: 60, top: 50, bottom: 130 };
const HEIGHTS = { sm: 22, md: 28, lg: 36 };
/** A flick: let go while the knob still moves at least this many px per ms. */
const FLICK = { speed: 0.11, window: 80 };
/** Read the shell accent (a CSS colour the canvas can paint with). */
function readAccent(element) {
    if (element === null)
        return '#4176e6';
    const value = getComputedStyle(element).getPropertyValue('--dsu-accent').trim();
    return value === '' ? '#4176e6' : value;
}
/**
 * Render one reference glass switch.
 * @param props - state, change callback, label and size.
 * @returns the switch button.
 */
export function GlassSwitch({ checked, onChange, label = '', ariaLabel, description, disabled = false, size = 'md', color, className, }) {
    const theme = useGlassTheme();
    const wrapRef = useRef(null);
    const checkedRef = useRef(checked);
    checkedRef.current = checked;
    const simRef = useRef({
        pos: { x: checked ? 1 : 0, v: 0 },
        press: { x: 0, v: 0 },
        pressed: false,
        dragPos: null,
    });
    const dragRef = useRef(null);
    const unit = HEIGHTS[size] / TRACK.h;
    const width = TRACK.w * unit;
    const height = TRACK.h * unit;
    const canvasW = (TRACK.w + MARGIN.x * 2) * unit;
    const canvasH = (TRACK.h + MARGIN.top + MARGIN.bottom) * unit;
    const { canvasRef, ready, invalidate } = useGlassCanvas(() => {
        const accent = color ?? readAccent(wrapRef.current);
        return {
            width: canvasW,
            height: canvasH,
            unit,
            cursorLight: true,
            step(dt, reduced) {
                const s = simRef.current;
                const target = s.dragPos ?? (checkedRef.current ? 1 : 0);
                if (reduced) {
                    s.pos = { x: target, v: 0 };
                    s.press = { x: s.pressed ? 1 : 0, v: 0 };
                    return false;
                }
                const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08;
                const pos = s.dragPos !== null
                    ? stepSpring(s.pos, target, 40, 1, dt)
                    : stepSpring(s.pos, target, 15, 0.7, dt);
                const press = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt);
                return pos || press;
            },
            draw(bg, _fg, tokens) {
                const s = simRef.current;
                drawTrack(bg, {
                    x: MARGIN.x * unit,
                    y: (MARGIN.top + TRACK.h / 2) * unit,
                    length: width,
                    height,
                    fillEnd: (MARGIN.x + TRACK.w) * unit,
                    track: tokens.track,
                    accent,
                    fillOpacity: saturate(s.pos.x),
                });
                const k = (KNOB.h * 1.55) / 120;
                const optics = { ...scaleOptics(sliderOptics, k), refraction: 26, cornerRadius: 999 };
                const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * 1.55, h: KNOB.h * 1.55 }, 1, optics);
                return {
                    ...lens,
                    x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * (TRACK.w - KNOB.w - PAD * 2),
                    y: MARGIN.top + TRACK.h / 2,
                    stretchX: 1,
                    stretchY: 1,
                    shiftX: 0,
                    frostCenter: '#ffffff',
                    frostEdge: '#e9ebef',
                };
            },
        };
    });
    /* The canvas is created before the wrapper ref exists on the first render:
       invalidate once mounted so the first draw reads the accent. A checked
       change from the outside has to wake the spring too. */
    useEffect(() => { invalidate(); }, [invalidate, theme, color, size]);
    useEffect(() => { invalidate(); }, [invalidate, checked]);
    const localX = (event) => event.clientX - event.currentTarget.getBoundingClientRect().left;
    const onPointerDown = (event) => {
        if (disabled || event.button !== 0)
            return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const s = simRef.current;
        s.pressed = true;
        dragRef.current = {
            id: event.pointerId,
            startX: localX(event),
            startPos: checked ? 1 : 0,
            moved: false,
            trail: [{ x: localX(event), t: event.timeStamp }],
        };
        invalidate();
    };
    const onPointerMove = (event) => {
        const drag = dragRef.current;
        if (drag === null || event.pointerId !== drag.id)
            return;
        drag.trail.push({ x: localX(event), t: event.timeStamp });
        while (drag.trail.length > 2 && event.timeStamp - drag.trail[0].t > FLICK.window)
            drag.trail.shift();
        const dx = localX(event) - drag.startX;
        if (!drag.moved && Math.abs(dx) < 3)
            return;
        drag.moved = true;
        simRef.current.dragPos = saturate(drag.startPos + dx / (TRACK.w - KNOB.w - PAD * 2));
        invalidate();
    };
    const onPointerUp = (event) => {
        const drag = dragRef.current;
        if (drag !== null && event.pointerId !== drag.id)
            return;
        dragRef.current = null;
        const s = simRef.current;
        s.pressed = false;
        invalidate();
        if (drag === null)
            return;
        if (event.type === 'pointercancel') {
            s.dragPos = null;
            return;
        }
        const first = drag.trail[0];
        const span = event.timeStamp - first.t;
        const speed = span > 0 && span <= FLICK.window * 2 ? (localX(event) - first.x) / span : 0;
        const next = !drag.moved
            ? !checked
            : Math.abs(speed) >= FLICK.speed
                ? speed > 0
                : (s.dragPos ?? 0) > 0.5;
        s.dragPos = null;
        if (next !== checked)
            onChange(next);
    };
    const text = label === '' ? null : (_jsxs("span", { className: css.switchText, children: [_jsx("span", { className: css.switchLabel, children: label }), description !== undefined ? _jsx("span", { className: css.switchDesc, children: description }) : null] }));
    return (_jsxs("div", { ref: wrapRef, className: [css.switchWrap, className].filter(Boolean).join(' '), "data-theme": theme, children: [_jsxs("button", { type: "button", role: "switch", "aria-checked": checked, "aria-label": ariaLabel ?? (label === '' ? 'switch' : label), title: ariaLabel ?? label, disabled: disabled, className: css.switchButton, style: { width, height }, onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: onPointerUp, onKeyDown: (event) => {
                    if (event.key !== ' ' && event.key !== 'Enter')
                        return;
                    event.preventDefault();
                    onChange(!checked);
                }, children: [ready ? null : (_jsx("span", { className: checked ? `${css.switchFallback} ${css.switchFallbackOn}` : css.switchFallback, "aria-hidden": "true", children: _jsx("span", { className: css.switchFallbackKnob }) })), _jsx("canvas", { ref: canvasRef, "aria-hidden": "true", className: css.switchCanvas, style: {
                            left: -MARGIN.x * unit,
                            top: -MARGIN.top * unit,
                            width: canvasW,
                            height: canvasH,
                        } })] }), text] }));
}
//# sourceMappingURL=GlassSwitch.js.map