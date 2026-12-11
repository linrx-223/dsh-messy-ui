/** Copy for the history-strip pin ("悬挂") action. */

/** Dictionary namespace owned by the pin entry. */
export const PIN_NS = 'pin'

/** All pin copy keys. */
export type PinKey = 'pin' | 'pinActive'

/** Simplified Chinese copy. */
export const zh: Record<PinKey, string> = {
  pin: '悬挂该段对话',
  pinActive: '取消悬挂',
}

/** English copy. */
export const en: Record<PinKey, string> = {
  pin: 'Pin this segment',
  pinActive: 'Unpin',
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The history-strip pin action copy. */
    pin: PinKey
  }
}
