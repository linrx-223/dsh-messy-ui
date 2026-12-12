/**
 * React lifecycle for the reference site's shared control renderer.
 *
 * The site wraps this in a Vue composable (`useGlassCanvas`); the runtime it
 * drives is framework-free, so this hook is the only React-specific part:
 * one shared WebGL2 context, one canvas per control, and the spec re-read on
 * every engine frame (so a state change only needs `invalidate`).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { getGlassRuntime, } from "../../liquid-glass/upstream/controls/glass/runtime.js";
/**
 * Mount the shared glass renderer on one canvas.
 * @param spec - returns the scene for the current frame (sizes, draw, springs).
 * @returns the canvas ref, first-frame flag and an invalidate callback.
 */
export function useGlassCanvas(spec) {
    const canvasRef = useRef(null);
    const specRef = useRef(spec);
    specRef.current = spec;
    const handleRef = useRef(null);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas === null)
            return undefined;
        let disposed = false;
        getGlassRuntime()
            .then(runtime => runtime.createView(canvas, () => specRef.current()))
            .then((view) => {
            if (disposed) {
                view.dispose();
                return;
            }
            handleRef.current = view;
            setReady(true);
            view.invalidate();
        })
            .catch(() => {
            if (!disposed)
                setReady(false);
        });
        return () => {
            disposed = true;
            handleRef.current?.dispose();
            handleRef.current = null;
            setReady(false);
        };
    }, []);
    const invalidate = useCallback(() => {
        handleRef.current?.invalidate();
    }, []);
    return { canvasRef, ready, invalidate };
}
/** Read the DSH theme attribute (the shell uses `body[data-ds-dark-theme]`). */
export function currentGlassTheme() {
    if (typeof document === 'undefined')
        return 'light';
    return document.body?.hasAttribute('data-ds-dark-theme') === true ? 'dark' : 'light';
}
/**
 * Follow the shell's theme: a canvas control is drawn once per theme, so a
 * flip has to re-render its `data-theme` wrapper (the runtime reads it from
 * the DOM on every draw).
 */
export function useGlassTheme() {
    const [theme, setTheme] = useState(currentGlassTheme);
    useEffect(() => {
        const observer = new MutationObserver(() => {
            const next = currentGlassTheme();
            setTheme(current => (current === next ? current : next));
        });
        observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
        return () => { observer.disconnect(); };
    }, []);
    return theme;
}
//# sourceMappingURL=useGlassCanvas.js.map