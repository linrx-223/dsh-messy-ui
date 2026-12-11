/**
 * Host atoms present in the shipped DSH 0.2.2 client runtime but newer than
 * the public @deepseek-ai/dsh-client-ui-primitives types this repo pins.
 * Runtime access is verified; this augmentation keeps `pnpm typecheck` useful.
 */
import type { ComponentType, ReactElement, SVGProps } from 'react'
import '@deepseek-ai/dsh-client-ui-primitives'
import '@deepseek-ai/dsh-client-ui-attachment'

declare module '@deepseek-ai/dsh-client-ui-primitives' {
  /** Plain-text run for user messages (stock plainText typography). */
  export function UserTextRun(props: { text: string }): ReactElement
  /* The 0.2.2 host renamed the outline glyphs to the `*Regular` suffix; the
   * pinned rc.5 types only carry the numbered names. */
  export const IconChevronDownOutlineRegular: ComponentType<SVGProps<SVGSVGElement>>
  export const IconCheckOutlineRegular: ComponentType<SVGProps<SVGSVGElement>>
  export const IconCopyOutlineRegular: ComponentType<SVGProps<SVGSVGElement>>
}

declare module '@deepseek-ai/dsh-client-ui-attachment' {
  /** Loads an attachment into a displayable URL (0.2.2 export). */
  export type ImageLoader = (attachment: unknown) => Promise<string>
}
