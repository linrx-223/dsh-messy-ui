import { type LiquidGlassConfig } from './fields.ts';
/** Root gate: the CSS material stands down while this is on. */
export declare const WEBGL_FLAG = "data-dsu-lg-engine";
/**
 * Mount/refresh/remove the WebGL lenses to match the current material.
 * @param lg - the normalized material config.
 * @returns true when at least one surface is rendered by the engine.
 */
export declare function syncWebglGlass(lg: LiquidGlassConfig): boolean;
/** Remove every lens and the root gate (material off / not light glass / GPU lost). */
export declare function stopWebglGlass(): void;
/** True when the engine has at least one mounted surface. */
export declare const isWebglGlassActive: () => boolean;
//# sourceMappingURL=webgl-layer.d.ts.map