/**
 * Slot contracts owned by host packages this repo does not depend on directly
 * (ui-layout / ui-theme). The shipped DSH 0.2.2 runtime mounts them, so the
 * declarations here restore the typed props the vendored registrations use.
 * Type-only: nothing is emitted, and the host's own SlotMap entries win at
 * runtime.
 */
import '@deepseek-ai/dsh-client-ui-slots'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface SlotMap {
    /** Floating overlays rendered above the app frame (preview pill, usage panel). */
    'shell.overlay': { kind: 'list'; scope: 'root' }
    /** The conversation's details column (history strip lives here). */
    details: { kind: 'single'; scope: 'session' }
    /** Child slot of the appearance settings section (theme-preference row). */
    'settings.appearance.item': { kind: 'list'; scope: 'root' }
  }
}
