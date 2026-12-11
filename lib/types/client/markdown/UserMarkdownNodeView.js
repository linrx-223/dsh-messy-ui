import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Keyed chat renderer shadowing `conversation.chat.node` for `user` and
 * `steering` cells (priority -1 beats ui-conversation's default renderer).
 * Reads the ui-custom settings scope's `renderUserMarkdown`: on, the bubble
 * text renders through MarkdownText; off, it falls back to the plain-text
 * bubble with /name @name reference chips — visually identical to stock.
 *
 * Self-contained on purpose: the platform purity gate forbids importing
 * another plugin's internals, so the bubble geometry, image gallery wiring,
 * reference chips and the copy/clock actions row are replicated here from
 * ui-conversation's MessageItem (only platform atoms are imported).
 */
import { memo, useEffect, useState } from 'react';
import { IconCheckOutlineRegular, IconCopyOutlineRegular, JsonBlock, MarkdownText, Tooltip, UserTextRun, writeClipboard, } from '@deepseek-ai/dsh-client-ui-primitives';
import css from './MarkdownRender.module.css';
/** Split a user node's content into text / images / remaining blocks. */
function contentParts(content) {
    const texts = [];
    const images = [];
    const rest = [];
    for (const block of content) {
        const b = block;
        if (b.type === 'text' && typeof b.text === 'string')
            texts.push(b.text);
        else if (b.type === 'image' && b.attachment !== undefined) {
            images.push({ attachment: b.attachment });
        }
        else
            rest.push(block);
    }
    return { text: texts.join(''), images, rest };
}
/** One image attachment with loading / ready / error states. */
function UserImageItem({ url, alt, errorLabel, index }) {
    const [state, setState] = useState(url != null ? 'loading' : 'error');
    useEffect(() => { setState(url != null ? 'loading' : 'error'); }, [url]);
    if (url == null || state === 'error') {
        return (_jsx("span", { className: `${css.imageItem} ${css.imageError}`, role: "img", "aria-label": errorLabel, children: errorLabel }, `missing-${index}`));
    }
    return (_jsx("img", { className: `${css.imageItem}${state === 'loading' ? ` ${css.imageLoading}` : ''}`, src: url, alt: alt, onLoad: () => setState('ready'), onError: () => setState('error') }, `${url}-${index}`));
}
/** Minimal image grid: the host's ImageGallery atom is gone on this build. */
function UserImageGrid({ images, load, alt, errorLabel }) {
    const [urls, setUrls] = useState([]);
    useEffect(() => {
        let alive = true;
        void Promise.all(images.map(async ({ attachment }) => {
            try {
                return await load(attachment);
            }
            catch {
                return null;
            }
        })).then((next) => {
            if (alive)
                setUrls(next);
        });
        return () => { alive = false; };
    }, [images, load]);
    if (images.length === 0)
        return null;
    return (_jsx("div", { className: css.imageGrid, children: images.map((_, index) => (_jsx(UserImageItem, { index: index, url: urls[index], alt: alt, errorLabel: errorLabel }, `image-${index}`))) }));
}
/** Same-day clock `HH:MM`, otherwise a locale numeric date + `HH:MM`. */
function formatClock(time, now = Date.now()) {
    if (!Number.isFinite(time))
        return '';
    const d = new Date(time);
    const n = new Date(now);
    if (Number.isNaN(d.getTime()) || Number.isNaN(n.getTime()))
        return '';
    const clock = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    if (d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate()) {
        return clock;
    }
    const date = new Intl.DateTimeFormat(undefined, { month: 'numeric', day: 'numeric' }).format(d);
    if (d.getFullYear() === n.getFullYear())
        return `${date} ${clock}`;
    const full = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'numeric', day: 'numeric' }).format(d);
    return `${full} ${clock}`;
}
/** Plain-text projection with /name @name reference chips (stock look). */
function projectUserText(text) {
    const re = /(^|\s)([/@][\w-]+)(?=\s|$)/g;
    const parts = [];
    let cursor = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
        const tokenStart = m.index + (m[1]?.length ?? 0);
        const label = m[2] ?? '';
        if (tokenStart > cursor)
            parts.push(_jsx(UserTextRun, { text: text.slice(cursor, tokenStart) }, cursor));
        parts.push(_jsx("span", { className: css.refChip, "data-ref-chip": label.startsWith('@') ? 'subagent' : 'skill', children: label }, tokenStart));
        cursor = tokenStart + label.length;
    }
    if (parts.length === 0)
        return _jsx(UserTextRun, { text: text });
    if (cursor < text.length)
        parts.push(_jsx(UserTextRun, { text: text.slice(cursor) }, cursor));
    return _jsx(_Fragment, { children: parts });
}
/** Copy + clock actions row (user bubble chrome). */
function UserBubbleActions({ text, time, t }) {
    const [copied, setCopied] = useState(false);
    const onCopy = () => {
        void writeClipboard(text).then((ok) => {
            if (!ok)
                return;
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1000);
        });
    };
    return (_jsxs("div", { className: css.actions, children: [Number.isFinite(time) ? _jsx("span", { className: css.timeStart, children: formatClock(time) }) : null, _jsx(Tooltip, { label: copied ? t('copied') : t('copy'), side: "bottom", children: _jsx("button", { type: "button", className: css.action, "aria-label": copied ? t('copied') : t('copy'), onClick: onCopy, children: copied ? _jsx(IconCheckOutlineRegular, {}) : _jsx(IconCopyOutlineRegular, {}) }) })] }));
}
/** Right-aligned bubble shared by user and steering rows. */
function UserStyleBubble({ content, imageLoader, renderMarkdown, t, actions, imageAlt, imageError }) {
    const { text, images, rest } = contentParts(content);
    const truncated = (total) => t('json.truncated', { total });
    const showBubble = text !== '' || rest.length > 0;
    return (_jsxs("div", { className: css.userRow, "data-time-hover-root": true, children: [_jsxs("div", { className: css.userStack, children: [_jsx(UserImageGrid, { images: images, load: imageLoader, alt: imageAlt, errorLabel: imageError }), showBubble && (_jsxs("div", { className: css.bubble, children: [renderMarkdown ? _jsx(MarkdownText, { text: text }) : projectUserText(text), rest.map((block, i) => (_jsx(JsonBlock, { label: t('message.extraBlock'), payload: block, truncatedLabel: truncated }, i)))] }))] }), actions?.(text)] }));
}
/** User and admitted-steering keyed Chat renderer (shadow, priority -1). */
export const UserMarkdownNodeView = memo(function UserMarkdownNodeView(props) {
    // `loadImage` is a 0.2.2 owner prop missing from the pinned conversation
    // typings; read it through a narrow widening like the pin action does.
    const { node, t, useMdRender, imageAlt, imageError } = props;
    const loadImage = props.loadImage;
    const md = useMdRender((value) => value);
    const renderMarkdown = md?.value?.renderUserMarkdown ?? false;
    const data = node.data;
    return (_jsx(UserStyleBubble, { content: data.content, imageLoader: loadImage, renderMarkdown: renderMarkdown, t: t, imageAlt: imageAlt, imageError: imageError, actions: (text) => _jsx(UserBubbleActions, { text: text, time: data.time, t: t }) }));
});
//# sourceMappingURL=UserMarkdownNodeView.js.map