import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { GLASS_LEVELS } from "../config.js";
import { cssSupports, previewMaterialOf, themePreviewVars } from "../preset-preview.js";
import css from './AppearancePreview.module.css';
/** Shadow geometry multiplier for the mini UI (a fraction of the real window). */
const SHADOW_SCALE = 0.5;
/** Blur multiplier for the mini's glass: the real radius on a canvas this
 * small would be sub-pixel, so it is kept legible instead of literal. */
const GLASS_BLUR_SCALE = 0.5;
const cleanString = (value, fallback) => typeof value === 'string' && value !== '' ? value : fallback;
const toNumber = (value, fallback) => typeof value === 'number' ? value : fallback;
/** Mini interface mock reflecting the staged draft. */
export function AppearancePreview({ config, badgeLabel }) {
    const fontFamily = cleanString(config.fontFamily, '');
    const codeFont = cleanString(config.codeFontFamily, '');
    const scale = toNumber(config.fontScale, 1);
    // Font sizes scale with the 字号缩放 knob so the mock shows the effect.
    const px = (n) => `${Math.round(n * scale)}px`;
    // The one backdrop-filter in the previews: the chat glass samples the mock's
    // own wallpaper. 'off' drops the layer entirely instead of blurring by zero.
    const glass = config.glass === 'off'
        ? 'none'
        : `blur(${Math.round(config.wallpaperBlur * GLASS_BLUR_SCALE * 10) / 10}px) saturate(${GLASS_LEVELS[config.glass].saturate})`;
    const previewStyle = themePreviewVars(config, {
        material: previewMaterialOf(config),
        shadowScale: SHADOW_SCALE,
        supports: cssSupports,
    });
    return (_jsx("div", { className: css.mock, style: {
            ...previewStyle,
            ['--pv-glass']: glass,
            fontFamily: fontFamily !== '' ? fontFamily : undefined,
        }, children: _jsxs("div", { className: css.window, style: { fontSize: px(10) }, children: [_jsxs("div", { className: css.sidebar, children: [_jsx("span", { className: css.navDot }), _jsx("span", { className: css.line }), _jsx("span", { className: css.line, style: { width: '70%' } }), _jsx("span", { className: css.navActive })] }), _jsxs("div", { className: css.main, children: [_jsxs("div", { className: css.topbar, children: [_jsx("span", { className: css.title, style: { fontFamily: codeFont !== '' ? codeFont : undefined }, children: "ui-custom" }), _jsx("span", { className: css.badge, children: badgeLabel })] }), _jsxs("div", { className: css.chat, children: [_jsx("div", { className: css.bubbleLeft }), _jsx("div", { className: css.bubbleRight }), _jsx("div", { className: css.bubbleLeft, style: { width: '62%' } })] }), _jsxs("div", { className: css.inputRow, children: [_jsx("span", { className: css.inputField }), _jsx("span", { className: css.send })] })] })] }) }));
}
//# sourceMappingURL=AppearancePreview.js.map