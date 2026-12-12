import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The 插件市场 tab: catalog cards with GitHub links and one-click install. */
import { useEffect, useState } from 'react';
import { DshActionMenu } from "../controls/ActionMenu.js";
import { DshDropdown } from "../controls/Dropdown.js";
import { GlassBadge, GlassButton, GlassCard, showToast } from "../controls/glass/GlassPrimitives.js";
import css from './MarketplaceTab.module.css';
/** Selectable discovery counts. */
const DISCOVER_LIMITS = [10, 20, 30, 50];
/**
 * Render the marketplace tab content.
 * @param props - composed slot props + injected controller face.
 * @returns the tab element tree.
 */
export function MarketplaceTab({ t, useMarketplace, install, refresh, setDiscoverSort, setDiscoverLimit }) {
    const state = useMarketplace((value) => value);
    const translator = t;
    const [flash, setFlash] = useState(null);
    // Flash the "copied" badge for a couple of seconds.
    useEffect(() => {
        if (state.copiedId === null)
            return;
        setFlash(state.copiedId);
        const timer = setTimeout(() => setFlash(null), 2500);
        return () => clearTimeout(timer);
    }, [state.copiedId]);
    return (_jsxs("div", { className: css.section, children: [_jsx("h2", { className: css.heading, children: translator('title') }), _jsx("p", { className: css.intro, children: translator('intro') }), _jsxs("div", { className: css.toolbar, children: [_jsxs("span", { className: css.source, children: [translator('sourceLabel'), translator(state.source === 'remote' ? 'source.remote' : 'source.bundled'), state.discoveredTotal !== null && ` · ${translator('totalLabel')}${state.discoveredTotal}`] }), _jsxs("div", { className: css.toolbarRight, children: [_jsx(DshDropdown, { label: translator('sort'), value: state.sort, size: "sm", options: [
                                    { id: 'stars', label: translator('sort.stars') },
                                    { id: 'date', label: translator('sort.date') },
                                ], onChange: (id) => {
                                    if (id === 'stars' || id === 'date')
                                        setDiscoverSort(id);
                                } }), _jsx(DshDropdown, { label: translator('limit'), value: String(state.limit), size: "sm", options: DISCOVER_LIMITS.map(count => ({ id: String(count), label: translator('limitOption', { n: count }) })), onChange: (id) => {
                                    const count = Number(id);
                                    if (Number.isFinite(count))
                                        setDiscoverLimit(count);
                                } }), _jsx(GlassButton, { size: "sm", variant: "quiet", onClick: refresh, disabled: state.refreshing, children: state.refreshing ? translator('refreshing') : translator('refresh') })] })] }), state.error !== null && (_jsxs("div", { className: css.error, role: "alert", children: [_jsx("p", { className: css.errorTitle, children: translator('error') }), _jsx("p", { className: css.errorHint, children: translator('errorHint') }), state.error.attempts.length > 0 && (_jsx("ul", { className: css.errorList, children: state.error.attempts.map((attempt, index) => (_jsxs("li", { className: css.errorItem, children: [_jsx("span", { className: css.errorUrl, children: attempt.url }), _jsxs("span", { className: css.errorCode, children: [translator(attempt.failure.code === 'network'
                                            ? 'errorNetwork'
                                            : attempt.failure.code === 'http'
                                                ? 'errorHttp'
                                                : 'errorInvalid'), attempt.failure.code === 'http' && 'status' in attempt.failure
                                            ? ` (${attempt.failure.status})`
                                            : ''] })] }, `${attempt.url}-${index}`))) }))] })), _jsx("div", { className: css.list, children: state.loading ? (_jsxs("div", { className: css.skeleton, "aria-busy": "true", "aria-label": translator('loading'), children: [_jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow }), _jsx("span", { className: css.skeletonRow })] })) : state.entries.length === 0 ? (_jsx("p", { className: css.intro, children: translator('empty') })) : state.entries.map((entry) => (_jsx(MarketplaceCard, { entry: entry, installed: state.installed.has(entry.package), copied: flash === entry.id, copyFailed: state.copyFailedId === entry.id, t: translator, onInstall: install }, entry.id))) })] }));
}
/** Menu glyphs are inlined: the host's icon table varies between DSH builds,
 * and an undefined icon component would take the whole tab down (React #130). */
function LinkGlyph() {
    return (_jsxs("svg", { className: css.menuGlyph, viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("path", { d: "M6.2 9.8 9.8 6.2" }), _jsx("path", { d: "M7.1 4.4 8.7 2.8a2.5 2.5 0 0 1 3.5 3.5l-1.6 1.6" }), _jsx("path", { d: "M8.9 11.6 7.3 13.2a2.5 2.5 0 0 1-3.5-3.5l1.6-1.6" })] }));
}
function CopyGlyph() {
    return (_jsxs("svg", { className: css.menuGlyph, viewBox: "0 0 16 16", "aria-hidden": "true", children: [_jsx("rect", { x: "5.5", y: "5.5", width: "7", height: "8", rx: "1.5" }), _jsx("path", { d: "M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v6.5A1.5 1.5 0 0 0 4 12h1.5" })] }));
}
/** One marketplace card. */
function MarketplaceCard({ entry, installed, copied, copyFailed, t, onInstall, }) {
    const [menuFlash, setMenuFlash] = useState(null);
    useEffect(() => {
        if (menuFlash === null)
            return undefined;
        const timer = setTimeout(() => { setMenuFlash(null); }, 2200);
        return () => { clearTimeout(timer); };
    }, [menuFlash]);
    return (_jsxs(GlassCard, { className: css.card, children: [_jsxs("div", { className: css.body, children: [_jsxs("div", { className: css.nameRow, children: [_jsx("span", { className: css.name, children: entry.name }), installed && _jsx(GlassBadge, { className: css.badge, children: t('installed') })] }), _jsx("span", { className: css.pkg, children: entry.package }), _jsx("p", { className: css.description, children: entry.description }), copied && _jsx("p", { className: `${css.hint} ${css.copied}`, children: t('copied') }), menuFlash !== null && (_jsx("p", { className: menuFlash === 'package' ? `${css.hint} ${css.copied}` : `${css.hint} ${css.copyFailed}`, children: menuFlash === 'package' ? t('copiedPackage') : t('copyPackageFailed') })), copyFailed && (_jsxs("div", { className: css.installFallback, children: [_jsx("p", { className: `${css.hint} ${css.copyFailed}`, children: t('copyFailed') }), _jsx("textarea", { className: css.installYaml, "aria-label": t('installYaml'), readOnly: true, rows: Math.min(8, entry.installYaml.split('\n').length + 1), value: entry.installYaml, onFocus: (event) => event.currentTarget.select() })] })), !installed && _jsx("p", { className: css.hint, children: t('installHint') })] }), _jsxs("div", { className: css.actions, children: [_jsx(GlassButton, { size: "sm", variant: installed ? 'ghost' : 'primary', disabled: installed, onClick: () => onInstall(entry), children: copied ? t('copied') : installed ? t('installed') : t('install') }), _jsx(DshActionMenu, { label: t('more'), text: t('more'), items: [
                            {
                                id: 'github',
                                label: t('openOnGitHub'),
                                description: t('menu.githubDesc'),
                                icon: _jsx(LinkGlyph, {}),
                                disabled: entry.repoUrl === '',
                            },
                            {
                                id: 'copyPackage',
                                label: t('menu.copyPackage'),
                                description: t('menu.copyPackageDesc'),
                                icon: _jsx(CopyGlyph, {}),
                            },
                        ], onSelect: (id) => {
                            if (id === 'github') {
                                if (entry.repoUrl !== '')
                                    window.open(entry.repoUrl, '_blank', 'noopener,noreferrer');
                                return;
                            }
                            if (id === 'copyPackage') {
                                void navigator.clipboard.writeText(entry.package).then(() => { setMenuFlash('package'); showToast(t('copiedPackage')); }, () => { setMenuFlash('failed'); showToast(t('copyPackageFailed'), { error: true }); });
                            }
                        } })] })] }));
}
//# sourceMappingURL=MarketplaceTab.js.map