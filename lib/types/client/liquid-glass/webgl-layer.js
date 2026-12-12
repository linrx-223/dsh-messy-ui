/**
 * WebGL2 liquid glass for the light-glass level.
 *
 * The light-glass theme presets (轻玻璃) render their surfaces with the same
 * engine as the reference site (LiquidGlass-Vue / upstream liquid-glass, MIT):
 * a real lens shader that bends the page behind the glass, frosts it, splits
 * the rim colours and mirrors the surroundings in the rim. `upstream/engine.ts`
 * and `upstream/dom-snapshot.ts` are copied verbatim from the reference (their
 * headers say so); this file is the thin DSH adapter that mounts one canvas per
 * enabled surface, hands the engine a rounded-rect lens and paints the backdrop
 * from the live DOM.
 *
 * The plain CSS material (liquid-glass.ts) stays the fallback: it is what the
 * user sees when WebGL2 is unavailable, and every non-light glass level keeps
 * using it untouched.
 */
import { DESIGN_HEIGHT, getGlassEngine, surfaceColorOf, } from "./upstream/engine.js";
import { drawAround, drawDom } from "./upstream/dom-snapshot.js";
import { LG_SURFACES } from "./fields.js";
/** Root gate: the CSS material stands down while this is on. */
export const WEBGL_FLAG = 'data-dsu-lg-engine';
/** Marks one surface that currently carries a WebGL overlay. */
const SURFACE_FLAG = 'data-dsu-lg-gl-surface';
/** The overlay host that holds the glass canvas (a sibling of the surface's content). */
const OVERLAY_FLAG = 'data-dsu-lg-gl';
/** GlassDialog.vue PANE + PANE_DARK: 60% tint, 10.25px frost, a 0.3px line, a bend close to the edge. */
const PANE = {
    tint: 0.6,
    darkTintColor: '#000000',
    lightTintColor: '#ffffff',
    blur: 10.25,
    frostMix: 0.89,
    frostEdge: 1.15,
    saturation: 1.5,
    bend: 'edge',
    bendDepth: 0.7,
    bendCurve: 12,
    refraction: 1,
    dispersion: 0.12,
    rim: 0.55,
    rimWidth: 1,
    inner: 1,
    reflection: 1,
    caustic: 1,
    mirror: 1,
    light: 1,
    borderAlphaDark: 0.79,
    borderAlphaLight: 0.08,
    borderColorDark: '#ffffff',
    borderColorLight: '#000000',
    borderWidth: 0.3,
    outlineAlpha: 0,
    outlineWidth: 1,
};
/** GlassInput / GlassSearch: 74% tint, 3.5px frost, a hairline outline, vivid colour. */
const FIELD = {
    tint: 0.74,
    darkTintColor: '#000000',
    lightTintColor: '#ffffff',
    blur: 3.5,
    frostMix: 1,
    frostEdge: 1,
    saturation: 2,
    bend: 'edge',
    bendDepth: 1,
    bendCurve: 1.6,
    refraction: 1,
    dispersion: 0.12,
    rim: 0.75,
    rimWidth: 1,
    inner: 0.25,
    reflection: 0.25,
    caustic: 0.25,
    mirror: 0.25,
    light: 1,
    borderAlphaDark: 0,
    borderAlphaLight: 0,
    borderColorDark: '#ffffff',
    borderColorLight: '#000000',
    borderWidth: 0,
    outlineAlpha: 0.13,
    outlineWidth: 0.85,
};
/** GlassCard.vue CARD_OPTICS + DARK: 62/64% tint, 3px frost, a bezel bend, a 0.95px line. */
const CARD = {
    tint: 0.62,
    darkTintColor: '#20232b',
    lightTintColor: '#ffffff',
    blur: 3,
    frostMix: 1,
    frostEdge: 1,
    saturation: 1.5,
    bend: 'bezel',
    bendDepth: 0.34,
    bendCurve: 12,
    refraction: 2.15,
    dispersion: 0.32,
    rim: 0.85,
    rimWidth: 1,
    inner: 0.55,
    reflection: 1,
    caustic: 1,
    mirror: 1.15,
    light: 0.55,
    borderAlphaDark: 0.45,
    borderAlphaLight: 0.32,
    borderColorDark: '#ffffff',
    borderColorLight: '#ffffff',
    borderWidth: 0.95,
    outlineAlpha: 0.17,
    outlineWidth: 0.1,
    bezelShine: 0.74,
};
/** Surface kind → reference recipe (dialog / popup panes, fields, compact blocks). */
function recipeFor(surface) {
    if (surface.key === 'composer')
        return FIELD;
    if (surface.key === 'code')
        return CARD;
    return PANE;
}
/** Canvas room around the glass body, in CSS px (the reference's card pads). */
const PAD_X = 8;
const PAD_TOP = 10;
const PAD_BOTTOM = 10;
/** Repaint at most this often after a scroll gesture settles, ms. */
const SCROLL_REPAINT_DELAY = 90;
/** Upper bound on live lenses (the CSS material capped its filters at 24 too). */
const MAX_SURFACES = 24;
/** Mounted surfaces, one per live element. */
const mounts = new Map();
/** Whether the last engine attempt reported a usable WebGL2 context. */
let engineUsable = true;
/** Whether the root gate is currently on. */
let gateOn = false;
/** Theme the mounted lenses last read colours for. */
let darkTheme = null;
/** Theme observer (dark/light + attribute flips that change the surface colour). */
let themeObserver = null;
/** Safety net: re-mounts a lens the host's renderer dropped, and clears stale surfaces. */
let sweepTimer = null;
/** Watches for surfaces that mount after the material was applied (menus, dialogs). */
let domObserver = null;
/** Coalesced DOM-triggered sync (0 = none scheduled). */
let domRaf = 0;
/** The material the mounted lenses were built for (re-read by the sweep). */
let lastConfig = null;
const isDarkNow = () => typeof document !== 'undefined' && document.body?.hasAttribute('data-ds-dark-theme') === true;
/** Small helper: resolve a CSS colour into the engine's 0..1 RGB triple. */
function rgbOf(engine, css, fallback) {
    try {
        const rgba = engine.resolveColor(css);
        return [rgba[0], rgba[1], rgba[2]];
    }
    catch {
        return fallback;
    }
}
/** The reference's two-layer card shadow, scaled by the material's 投影 knob. */
function shadowCss(strength) {
    const s = Math.max(0, Math.min(1, strength / 100));
    if (s === 0)
        return 'none';
    return `0 16.5px 36px rgba(0, 0, 0, ${(0.28 * s).toFixed(3)}), 0 26.4px 55.9px rgba(0, 0, 0, ${(0.22 * s).toFixed(3)})`;
}
/**
 * Mount the WebGL lens on one surface element.
 * @param element - the host surface (dialog, menu, composer, …).
 * @param surface - its descriptor from LG_SURFACES.
 * @param lg - the current material config (blur / shadow scale only).
 * @returns the mount handle, or null when the engine cannot run.
 */
function mountSurface(element, surface, lg) {
    const engine = getGlassEngine();
    if (engine === null) {
        engineUsable = false;
        return null;
    }
    const overlay = document.createElement('div');
    overlay.className = 'dsu-lg-gl';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute(OVERLAY_FLAG, '1');
    overlay.style.cssText = [
        'position:absolute',
        'inset:0',
        'z-index:-1',
        'pointer-events:none',
        'border-radius:inherit',
        'isolation:isolate',
    ].join(';');
    /* The overlay is positioned against the surface; the gated stylesheet gives
     * static hosts a relative box, but the first frame must already be right. */
    const wasStatic = getComputedStyle(element).position === 'static';
    if (wasStatic)
        element.style.position = 'relative';
    element.style.isolation = 'isolate';
    element.insertBefore(overlay, element.firstChild);
    element.setAttribute(SURFACE_FLAG, '1');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0';
    overlay.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (ctx === null) {
        overlay.remove();
        element.removeAttribute(SURFACE_FLAG);
        if (wasStatic)
            element.style.position = '';
        element.style.isolation = '';
        return null;
    }
    const recipe = recipeFor(surface);
    let w = 0;
    let h = 0;
    let radius = 0;
    let surfaceColor = [0.07, 0.07, 0.08];
    let dark = isDarkNow();
    let tintColor = rgbOf(engine, dark ? recipe.darkTintColor : recipe.lightTintColor, [0, 0, 0]);
    let borderColor = rgbOf(engine, dark ? recipe.borderColorDark : recipe.borderColorLight, [1, 1, 1]);
    let current = lg;
    let disposed = false;
    let scrollTimer = null;
    const readLook = () => {
        w = overlay.offsetWidth;
        h = overlay.offsetHeight;
        const st = getComputedStyle(overlay);
        const px = parseFloat(st.borderTopLeftRadius) || 0;
        radius = px >= Math.min(w, h) / 2 - 0.5 ? 999 : px;
        dark = isDarkNow();
        surfaceColor = rgbOf(engine, surfaceColorOf(element), [0.07, 0.07, 0.08]);
        tintColor = rgbOf(engine, dark ? recipe.darkTintColor : recipe.lightTintColor, tintColor);
        borderColor = rgbOf(engine, dark ? recipe.borderColorDark : recipe.borderColorLight, borderColor);
    };
    const view = {
        canvas,
        ctx,
        dirty: true,
        visible: true,
        step: () => false,
        lens: (refresh) => {
            if (refresh)
                readLook();
            if (w < 2 || h < 2)
                return null;
            const rect = overlay.getBoundingClientRect();
            if (rect.width < 1 || rect.height < 1)
                return null;
            const unit = h / DESIGN_HEIGHT;
            /* The material's 模糊 knob scales the recipe's own frost; 2 (the shipped
             * default) lands exactly on the reference value. */
            const blur = Math.max(0, recipe.blur * (0.6 + current.liquidGlassBlur / 5));
            const bevelWidth = recipe.bend === 'bezel' ? (recipe.bendDepth * Math.min(w, h)) / 2 : 0;
            const bevel = Math.min(DESIGN_HEIGHT * 0.42, radius === 999 ? DESIGN_HEIGHT * 0.42 : (radius / unit) * 1.2);
            const lens = {
                left: -PAD_X,
                top: -PAD_TOP,
                width: w + 2 * PAD_X,
                height: h + PAD_TOP + PAD_BOTTOM,
                unit,
                cx: PAD_X + w / 2,
                cy: PAD_TOP + h / 2,
                hx: w / 2,
                hy: h / 2,
                radius,
                bodyX: 0,
                bevel,
                band: radius === 999 ? undefined : bevel * 0.35 * recipe.bendDepth,
                // The reference draws its shadow in CSS (see shadowCss): the engine's
                // own shadow stays off so the two cannot double up.
                shadow: 0,
                shadowSoftness: 34,
                shadowOffset: 22,
                strength: recipe.light,
                color: tintColor,
                border: borderColor,
                borderAlpha: dark ? recipe.borderAlphaDark : recipe.borderAlphaLight,
                borderWidth: recipe.borderWidth,
                outline: recipe.outlineAlpha > 0
                    ? { color: [0, 0, 0], alpha: recipe.outlineAlpha, width: recipe.outlineWidth }
                    : undefined,
                surface: surfaceColor,
                edgeClear: 0.2,
                cursorLight: false,
                pointerLight: false,
                screenX: rect.left + rect.width / 2,
                screenY: rect.top + rect.height / 2,
                tune: {
                    rim: recipe.rim,
                    rimWidth: recipe.rimWidth,
                    fresnel: 1,
                    inner: recipe.inner,
                    reflection: recipe.reflection,
                    caustic: recipe.caustic,
                    mirror: recipe.mirror,
                    bendCurve: recipe.bendCurve,
                    bendDepth: recipe.bendDepth,
                    saturation: recipe.saturation,
                    frostEdge: recipe.frostEdge,
                },
                reflection: {
                    height: h,
                    live: false,
                    paint: (around, reach) => {
                        const r = overlay.getBoundingClientRect();
                        drawAround(around, document.body, {
                            left: r.left - PAD_X,
                            top: r.top - PAD_TOP,
                            width: w + 2 * PAD_X,
                            height: h + PAD_TOP + PAD_BOTTOM,
                        }, reach, {
                            skip: (el) => el === element,
                        });
                    },
                },
                refraction: {
                    paint: (back) => {
                        back.translate(PAD_X, PAD_TOP);
                        back.fillStyle = `rgb(${Math.round(surfaceColor[0] * 255)} ${Math.round(surfaceColor[1] * 255)} ${Math.round(surfaceColor[2] * 255)})`;
                        back.fillRect(-PAD_X, -PAD_TOP, w + 2 * PAD_X, h + PAD_TOP + PAD_BOTTOM);
                        const r = overlay.getBoundingClientRect();
                        drawDom(back, document.body, {
                            origin: { left: r.left, top: r.top },
                            region: {
                                left: r.left - PAD_X,
                                top: r.top - PAD_TOP,
                                right: r.left + w + PAD_X,
                                bottom: r.top + h + PAD_BOTTOM,
                            },
                            // The surface itself (and everything in it, including this
                            // canvas) is already on top of the glass: leave it out of the
                            // picture or the glass would refract a copy of its own content.
                            skip: (el) => el === element || el === overlay || el === canvas,
                        });
                    },
                    refract: recipe.bend === 'edge' ? 44 * recipe.refraction : 0,
                    magnify: 0,
                    dispersion: recipe.dispersion,
                    blurCenter: 0.35,
                    blurEdge: 2.2,
                    frost: recipe.tint,
                    blur,
                    blurMix: recipe.frostMix,
                    bezel: recipe.bend === 'bezel'
                        ? {
                            depth: bevelWidth,
                            bend: recipe.refraction * 0.5 * bevelWidth,
                            split: 0.2 * recipe.dispersion,
                            shine: recipe.bezelShine,
                        }
                        : undefined,
                },
            };
            return lens;
        },
        lost: () => {
            // The GPU context is gone: fall back to the CSS material for every
            // surface, not just this one.
            stopWebglGlass();
        },
    };
    engine.add(view);
    const ro = new ResizeObserver(() => {
        view.dirty = true;
        engine.wake();
    });
    ro.observe(overlay);
    const io = new IntersectionObserver(([entry]) => {
        view.visible = entry.isIntersecting;
        if (view.visible) {
            view.dirty = true;
            engine.wake();
        }
    });
    io.observe(overlay);
    /* A scroll changes what lies behind a pinned surface (the composer, a
       dialog): repaint once the gesture settles instead of on every event. */
    const onScroll = (event) => {
        const box = event.target instanceof Element ? event.target : null;
        if (box !== null && box !== document.documentElement && box !== document.body) {
            const a = box.getBoundingClientRect();
            const b = overlay.getBoundingClientRect();
            if (!(a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom))
                return;
        }
        if (scrollTimer !== null)
            window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
            scrollTimer = null;
            if (disposed)
                return;
            view.repaint = true;
            engine.wake();
        }, SCROLL_REPAINT_DELAY);
    };
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return {
        surface,
        overlay,
        refresh: () => {
            view.dirty = true;
            engine.wake();
        },
        update: (next) => {
            current = next;
            document.documentElement.style.setProperty('--dsu-lg-engine-shadow', shadowCss(next.liquidGlassShadow));
            view.dirty = true;
            engine.wake();
        },
        dispose: () => {
            disposed = true;
            if (scrollTimer !== null)
                window.clearTimeout(scrollTimer);
            window.removeEventListener('scroll', onScroll, { capture: true });
            ro.disconnect();
            io.disconnect();
            engine.remove(view);
            overlay.remove();
            element.removeAttribute(SURFACE_FLAG);
            if (wasStatic)
                element.style.position = '';
            element.style.isolation = '';
        },
    };
}
/**
 * Mount/refresh/remove the WebGL lenses to match the current material.
 * @param lg - the normalized material config.
 * @returns true when at least one surface is rendered by the engine.
 */
export function syncWebglGlass(lg) {
    if (typeof document === 'undefined')
        return false;
    const engine = getGlassEngine();
    if (engine === null || !engineUsable) {
        stopWebglGlass();
        return false;
    }
    if (themeObserver === null) {
        themeObserver = new MutationObserver(() => {
            const dark = isDarkNow();
            if (dark === darkTheme)
                return;
            darkTheme = dark;
            for (const [, mount] of mounts)
                mount.refresh();
        });
        themeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    }
    const seen = new Set();
    const configChanged = lastConfig !== lg;
    for (const surface of LG_SURFACES) {
        if (!lg[surface.field])
            continue;
        for (const selector of surface.sel) {
            let nodes;
            try {
                nodes = document.querySelectorAll(selector);
            }
            catch {
                continue;
            }
            for (const node of nodes) {
                if (!(node instanceof HTMLElement) || seen.has(node))
                    continue;
                seen.add(node);
                const existing = mounts.get(node);
                if (existing !== undefined) {
                    const alive = existing.overlay.parentElement === node;
                    if (existing.surface === surface && alive) {
                        if (configChanged)
                            existing.update(lg);
                        continue;
                    }
                    existing.dispose();
                    mounts.delete(node);
                }
                if (mounts.size >= MAX_SURFACES)
                    continue;
                const mount = mountSurface(node, surface, lg);
                if (mount !== null)
                    mounts.set(node, mount);
            }
        }
    }
    for (const [element, mount] of [...mounts]) {
        if (seen.has(element) && element.isConnected)
            continue;
        mount.dispose();
        mounts.delete(element);
    }
    /* Keep the CSS material's own gates in step: the material stylesheet reads
       WEBGL_FLAG to stand down on the surfaces the engine draws. */
    const on = mounts.size > 0;
    if (on !== gateOn) {
        gateOn = on;
        if (on) {
            document.documentElement.setAttribute(WEBGL_FLAG, '1');
            document.documentElement.style.setProperty('--dsu-lg-engine-shadow', shadowCss(lg.liquidGlassShadow));
            darkTheme = isDarkNow();
        }
        else {
            document.documentElement.removeAttribute(WEBGL_FLAG);
            document.documentElement.style.removeProperty('--dsu-lg-engine-shadow');
            darkTheme = null;
        }
    }
    lastConfig = lg;
    /* Menus, dialogs and popovers mount after the material was applied: watch
       the shell and mount them on the next frame instead of waiting for the
       five-second safety sweep. */
    if (domObserver === null && typeof MutationObserver !== 'undefined') {
        domObserver = new MutationObserver(() => {
            if (lastConfig === null || mounts.size === 0 || domRaf !== 0)
                return;
            domRaf = window.requestAnimationFrame(() => {
                domRaf = 0;
                if (lastConfig !== null)
                    syncWebglGlass(lastConfig);
            });
        });
        domObserver.observe(document.body, { childList: true, subtree: true });
    }
    if (mounts.size > 0 && sweepTimer === null && typeof window !== 'undefined') {
        /* The host's renderer may rebuild a surface's subtree and drop the
         * overlay with it; a low-frequency pass remounts what went missing. */
        sweepTimer = window.setInterval(() => {
            if (lastConfig !== null)
                syncWebglGlass(lastConfig);
        }, 5000);
    }
    return on;
}
/** Remove every lens and the root gate (material off / not light glass / GPU lost). */
export function stopWebglGlass() {
    if (typeof document === 'undefined')
        return;
    for (const [, mount] of [...mounts])
        mount.dispose();
    mounts.clear();
    if (sweepTimer !== null && typeof window !== 'undefined')
        window.clearInterval(sweepTimer);
    sweepTimer = null;
    if (domRaf !== 0 && typeof window !== 'undefined')
        window.cancelAnimationFrame(domRaf);
    domRaf = 0;
    domObserver?.disconnect();
    domObserver = null;
    lastConfig = null;
    themeObserver?.disconnect();
    themeObserver = null;
    darkTheme = null;
    gateOn = false;
    document.documentElement.removeAttribute(WEBGL_FLAG);
    document.documentElement.style.removeProperty('--dsu-lg-engine-shadow');
    engineUsable = true;
}
/** True when the engine has at least one mounted surface. */
export const isWebglGlassActive = () => mounts.size > 0;
//# sourceMappingURL=webgl-layer.js.map