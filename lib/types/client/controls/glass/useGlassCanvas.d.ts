/**
 * React lifecycle for the reference site's shared control renderer.
 *
 * The site wraps this in a Vue composable (`useGlassCanvas`); the runtime it
 * drives is framework-free, so this hook is the only React-specific part:
 * one shared WebGL2 context, one canvas per control, and the spec re-read on
 * every engine frame (so a state change only needs `invalidate`).
 */
import { type RefObject } from 'react';
import { type GlassViewSpec } from '../../liquid-glass/upstream/controls/glass/runtime.ts';
export interface GlassCanvasHandle {
    /** Attach to the control's `<canvas>`. */
    canvasRef: RefObject<HTMLCanvasElement>;
    /** True once the engine has drawn the first frame. */
    ready: boolean;
    /** Ask for another frame after a state change the springs read. */
    invalidate: () => void;
}
/**
 * Mount the shared glass renderer on one canvas.
 * @param spec - returns the scene for the current frame (sizes, draw, springs).
 * @returns the canvas ref, first-frame flag and an invalidate callback.
 */
export declare function useGlassCanvas(spec: () => GlassViewSpec): GlassCanvasHandle;
/** The host's active theme, as the canvas runtime reads it from `[data-theme]`. */
export type GlassTheme = 'light' | 'dark';
/** Read the DSH theme attribute (the shell uses `body[data-ds-dark-theme]`). */
export declare function currentGlassTheme(): GlassTheme;
/**
 * Follow the shell's theme: a canvas control is drawn once per theme, so a
 * flip has to re-render its `data-theme` wrapper (the runtime reads it from
 * the DOM on every draw).
 */
export declare function useGlassTheme(): GlassTheme;
//# sourceMappingURL=useGlassCanvas.d.ts.map