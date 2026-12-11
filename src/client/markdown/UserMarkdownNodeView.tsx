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

import { memo, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime, TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import {
  IconCheckOutlineRegular, IconCopyOutlineRegular, JsonBlock, MarkdownText, Tooltip, UserTextRun, writeClipboard,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { ImageLoader } from '@deepseek-ai/dsh-client-ui-attachment'
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type { UserMessageNode } from '@deepseek-ai/dsh-client-runtime/client'
import type { UiCustomSection } from '../../shared.ts'
import css from './MarkdownRender.module.css'

// Type-only: pulls the merged slot/locale maps (the `conversation.chat.node`
// keyed slot and the `conversation` locale namespace) from the platform
// package — erased before bundling, so the purity gate never sees it.
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'

type UserImage = Extract<UserMessageNode['content'][number], { type: 'image' }>

/** Registration-side face: the ui-custom scope behind the toggle. */
export interface MarkdownRenderInjected {
  hooks: {
    mdRender: SettingsScope<UiCustomSection>
  }
  /** Localized alt text for user image attachments. */
  imageAlt: string
  /** Localized failure label for an unloadable image. */
  imageError: string
}

/** Full props of the shadowed user/steering renderer. */
export type UserMarkdownNodeProps =
  PropsRuntime<'conversation.chat.node', 'user' | 'steering'>
  & PropsLocale<'conversation'>
  & InjectFace<MarkdownRenderInjected>

/** Split a user node's content into text / images / remaining blocks. */
function contentParts(content: readonly unknown[]): {
  text: string
  images: { attachment: UserImage['attachment'] }[]
  rest: unknown[]
} {
  const texts: string[] = []
  const images: { attachment: UserImage['attachment'] }[] = []
  const rest: unknown[] = []
  for (const block of content) {
    const b = block as { type?: string; text?: string; attachment?: unknown }
    if (b.type === 'text' && typeof b.text === 'string') texts.push(b.text)
    else if (b.type === 'image' && b.attachment !== undefined) {
      images.push({ attachment: (b as UserImage).attachment })
    }
    else rest.push(block)
  }
  return { text: texts.join(''), images, rest }
}

/** One image attachment with loading / ready / error states. */
function UserImageItem({ url, alt, errorLabel, index }: {
  url: string | null | undefined
  alt: string
  errorLabel: string
  index: number
}): ReactNode {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(url != null ? 'loading' : 'error')
  useEffect(() => { setState(url != null ? 'loading' : 'error') }, [url])
  if (url == null || state === 'error') {
    return (
      <span
        key={`missing-${index}`}
        className={`${css.imageItem} ${css.imageError}`}
        role="img"
        aria-label={errorLabel}
      >
        {errorLabel}
      </span>
    )
  }
  return (
    <img
      key={`${url}-${index}`}
      className={`${css.imageItem}${state === 'loading' ? ` ${css.imageLoading}` : ''}`}
      src={url}
      alt={alt}
      onLoad={() => setState('ready')}
      onError={() => setState('error')}
    />
  )
}

/** Minimal image grid: the host's ImageGallery atom is gone on this build. */
function UserImageGrid({ images, load, alt, errorLabel }: {
  images: { attachment: UserImage['attachment'] }[]
  load: ImageLoader
  alt: string
  errorLabel: string
}): ReactNode {
  const [urls, setUrls] = useState<readonly (string | null)[]>([])
  useEffect(() => {
    let alive = true
    void Promise.all(images.map(async ({ attachment }) => {
      try {
        return await load(attachment)
      } catch {
        return null
      }
    })).then((next) => {
      if (alive) setUrls(next)
    })
    return () => { alive = false }
  }, [images, load])
  if (images.length === 0) return null
  return (
    <div className={css.imageGrid}>
      {images.map((_, index) => (
        <UserImageItem
          key={`image-${index}`}
          index={index}
          url={urls[index]}
          alt={alt}
          errorLabel={errorLabel}
        />
      ))}
    </div>
  )
}

/** Same-day clock `HH:MM`, otherwise a locale numeric date + `HH:MM`. */
function formatClock(time: number, now: number = Date.now()): string {
  if (!Number.isFinite(time)) return ''
  const d = new Date(time)
  const n = new Date(now)
  if (Number.isNaN(d.getTime()) || Number.isNaN(n.getTime())) return ''
  const clock = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(d)
  if (d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate()) {
    return clock
  }
  const date = new Intl.DateTimeFormat(undefined, { month: 'numeric', day: 'numeric' }).format(d)
  if (d.getFullYear() === n.getFullYear()) return `${date} ${clock}`
  const full = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'numeric', day: 'numeric' }).format(d)
  return `${full} ${clock}`
}

/** Plain-text projection with /name @name reference chips (stock look). */
function projectUserText(text: string): ReactNode {
  const re = /(^|\s)([/@][\w-]+)(?=\s|$)/g
  const parts: ReactNode[] = []
  let cursor = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const tokenStart = m.index + (m[1]?.length ?? 0)
    const label = m[2] ?? ''
    if (tokenStart > cursor) parts.push(<UserTextRun key={cursor} text={text.slice(cursor, tokenStart)} />)
    parts.push(
      <span key={tokenStart} className={css.refChip} data-ref-chip={label.startsWith('@') ? 'subagent' : 'skill'}>
        {label}
      </span>,
    )
    cursor = tokenStart + label.length
  }
  if (parts.length === 0) return <UserTextRun text={text} />
  if (cursor < text.length) parts.push(<UserTextRun key={cursor} text={text.slice(cursor)} />)
  return <>{parts}</>
}

/** Copy + clock actions row (user bubble chrome). */
function UserBubbleActions({ text, time, t }: {
  text: string
  time?: number | undefined
  t: TranslateNS<'conversation'>
}) {
  const [copied, setCopied] = useState(false)
  const onCopy = (): void => {
    void writeClipboard(text).then((ok) => {
      if (!ok) return
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1000)
    })
  }
  return (
    <div className={css.actions}>
      {Number.isFinite(time) ? <span className={css.timeStart}>{formatClock(time as number)}</span> : null}
      <Tooltip label={copied ? t('copied') : t('copy')} side="bottom">
        <button type="button" className={css.action} aria-label={copied ? t('copied') : t('copy')} onClick={onCopy}>
          {copied ? <IconCheckOutlineRegular /> : <IconCopyOutlineRegular />}
        </button>
      </Tooltip>
    </div>
  )
}

/** Right-aligned bubble shared by user and steering rows. */
function UserStyleBubble({ content, imageLoader, renderMarkdown, t, actions, imageAlt, imageError }: {
  content: readonly unknown[]
  imageLoader: ImageLoader
  /** Whether the text renders through MarkdownText (else plain + chips). */
  renderMarkdown: boolean
  t: TranslateNS<'conversation'>
  actions?: (text: string) => ReactNode
  imageAlt: string
  imageError: string
}): ReactNode {
  const { text, images, rest } = contentParts(content)
  const truncated = (total: number): string => t('json.truncated', { total })
  const showBubble = text !== '' || rest.length > 0
  return (
    <div className={css.userRow} data-time-hover-root>
      <div className={css.userStack}>
        <UserImageGrid images={images} load={imageLoader} alt={imageAlt} errorLabel={imageError} />
        {showBubble && (
          <div className={css.bubble}>
            {renderMarkdown ? <MarkdownText text={text} /> : projectUserText(text)}
            {rest.map((block, i) => (
              <JsonBlock key={i} label={t('message.extraBlock')} payload={block} truncatedLabel={truncated} />
            ))}
          </div>
        )}
      </div>
      {actions?.(text)}
    </div>
  )
}

/** User and admitted-steering keyed Chat renderer (shadow, priority -1). */
export const UserMarkdownNodeView = memo(function UserMarkdownNodeView(props: UserMarkdownNodeProps) {
  // `loadImage` is a 0.2.2 owner prop missing from the pinned conversation
  // typings; read it through a narrow widening like the pin action does.
  const { node, t, useMdRender, imageAlt, imageError } = props
  const loadImage = (props as UserMarkdownNodeProps & { loadImage: ImageLoader }).loadImage
  const md = useMdRender((value) => value)
  const renderMarkdown = md?.value?.renderUserMarkdown ?? false
  const data = node.data
  return (
    <UserStyleBubble
      content={data.content}
      imageLoader={loadImage}
      renderMarkdown={renderMarkdown}
      t={t}
      imageAlt={imageAlt}
      imageError={imageError}
      actions={(text) => <UserBubbleActions text={text} time={data.time} t={t} />}
    />
  )
})
