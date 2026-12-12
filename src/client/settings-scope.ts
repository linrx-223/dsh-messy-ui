/**
 * Settings scope backed by the Host settings service (DSH 0.2.x).
 *
 * Vendored because the 0.2.2 desktop Host does not expose the newer
 * `settingsScope` service: field writes go through `ctx.remote.settings` and
 * land in the profile configuration document. Reads start from the loader
 * config and adopt the Host's layered value once the describe call settles; a
 * localStorage mirror keeps the last known state for the moment that service
 * is unavailable.
 *
 * Only fields that differ from the schema defaults count as explicit, so a
 * defaulted field never masks the preset it would otherwise override.
 */
import { DEFAULTS, normalizeConfig, type CustomThemeConfig } from './config.ts'
import { LG_FIELDS } from './liquid-glass/fields.ts'
import { resolvePreset } from './presets.ts'
import { DEFAULT_SWITCH_STYLE, UI_CUSTOM_SETTINGS_NS, type UiCustomSection } from '../shared.ts'

/** One settings mutation op (Host settings service protocol). */
export interface SettingsOp {
  op: 'set' | 'unset'
  path: [string]
  value?: unknown
}

/** A Host settings view for one namespace. */
export interface SettingsView {
  revision?: number
  value?: Record<string, unknown>
}

/** The Host settings remote face this scope needs. */
export interface SettingsRemote {
  describe(): Promise<unknown>
  mutate(ns: string, ops: readonly SettingsOp[], revision?: number): Promise<unknown>
}

/** Snapshot shape consumed by the settings-section hooks. */
export interface SettingsSnapshot {
  status: 'ready'
  value: UiCustomSection
  /** Whether the section accepts writes (the Host document is writable). */
  writable: boolean
  /** Raw explicit user layer (absent here: the Host document is the source). */
  user?: Partial<UiCustomSection>
}

/** The plugin settings scope (set / unset + the batch forms the panel needs). */
export interface PluginSettingsScope {
  readonly value: UiCustomSection
  getSnapshot(): SettingsSnapshot
  subscribe(listener: (snapshot: SettingsSnapshot) => void): () => void
  /** Resolves true when the Host accepted the write, false when it was rejected. */
  set(field: string, next: unknown): Promise<boolean>
  unset(field: string): Promise<boolean>
  setMany(entries: readonly (readonly [string, unknown])[]): Promise<boolean>
  unsetMany(fields: readonly string[]): Promise<boolean>
}

const isSame = (left: unknown, right: unknown): boolean => JSON.stringify(left) === JSON.stringify(right)

/**
 * Non-theme settings that still need a "default = remove the explicit layer"
 * comparison. Theme knobs read DEFAULTS; these live beside it so a fresh
 * default value never becomes an explicit override.
 */
const SETTINGS_DEFAULTS: Readonly<Record<string, unknown>> = {
  switchStyle: DEFAULT_SWITCH_STYLE,
}

const defaultOf = (field: string): unknown =>
  field in SETTINGS_DEFAULTS ? SETTINGS_DEFAULTS[field] : (DEFAULTS as unknown as Record<string, unknown>)[field]

/** Slice a raw settings object down to the fields that differ from defaults. */
const explicitFrom = (source: unknown): Record<string, unknown> => {
  const out: Record<string, unknown> = {}
  if (source === undefined || source === null || typeof source !== 'object') return out
  for (const [key, next] of Object.entries(source)) {
    if (key === 'preset') continue
    if (next === undefined) continue
    if (isSame(defaultOf(key), next)) continue
    out[key] = next
  }
  return out
}

/**
 * Create the settings scope over the Host settings remote.
 * @param remote - the `ctx.remote.settings` face.
 * @param config - the loader-layer config (initial explicit values).
 * @returns the scope handle.
 */
export function createSettingsScope(
  remote: SettingsRemote,
  config?: Partial<CustomThemeConfig>,
): PluginSettingsScope {
  const KEY = 'dsu:ui-custom'
  const NS = UI_CUSTOM_SETTINGS_NS
  const presetOf = (source: unknown): Partial<CustomThemeConfig> | undefined => {
    const id = typeof source === 'object' && source !== null
      ? (source as { preset?: unknown }).preset
      : undefined
    return resolvePreset(typeof id === 'string' ? id : '')
  }
  let explicit = explicitFrom(config)
  let preset = presetOf(config)
  /**
   * Build the resolved section: theme fields go through normalizeConfig, every
   * other settings field (motion / history / marketplace / features …) passes
   * through from the explicit layer. Dropping them would freeze those sections
   * on their fallback defaults.
   */
  const buildValue = (): UiCustomSection => {
    const normalized = normalizeConfig(explicit as Partial<CustomThemeConfig>, preset) as unknown as Record<string, unknown>
    const out: Record<string, unknown> = { ...normalized }
    for (const [key, next] of Object.entries(explicit)) {
      if (!(key in out)) out[key] = next
    }
    return out as unknown as UiCustomSection
  }
  let value = buildValue()
  let revision: number | undefined
  let remoteAvailable = true
  let snap: SettingsSnapshot = { status: 'ready', value, writable: true }
  const listeners = new Set<(snapshot: SettingsSnapshot) => void>()
  /** Snapshot identity is stable between changes (React's useSyncExternalStore contract). */
  const snapshot = (): SettingsSnapshot => snap
  const emit = (): void => {
    snap = { status: 'ready', value, writable: true }
    for (const listener of [...listeners]) {
      try {
        listener(snap)
      } catch { /* listener failure is not ours */ }
    }
  }
  const mirror = (): void => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ preset, explicit }))
    } catch { /* storage may be unavailable */ }
  }
  const adopt = (view: unknown): void => {
    if (view === undefined || view === null || typeof view !== 'object') return
    const settingsView = view as SettingsView
    if (typeof settingsView.revision === 'number') revision = settingsView.revision
    const incoming = settingsView.value
    if (incoming === undefined || incoming === null || typeof incoming !== 'object') return
    preset = presetOf(incoming)
    const fromLoader = explicitFrom(config)
    const fromHost = explicitFrom(incoming)
    /* Fields the Host never projects (the customCss escape hatch among them) stay
     * with their loader value instead of being dropped by the Host snapshot. */
    for (const key of Object.keys(fromLoader)) {
      if (!(key in fromHost)) fromHost[key] = fromLoader[key]
    }
    /* The Host only projects its form-backed fields. Material knobs live in
     * the browser scope, so preserve them when a remote snapshot is adopted
     * (otherwise the first mutate() response silently switches them off). */
    for (const key of LG_FIELDS) {
      if (!(key in explicit)) continue
      if (!(key in fromHost) || fromHost[key] === (DEFAULTS as unknown as Record<string, unknown>)[key]) {
        fromHost[key] = explicit[key]
      }
    }
    explicit = fromHost
    value = buildValue()
    mirror()
    emit()
  }
  /**
   * Push ops through the Host. Resolves true when accepted, false when the
   * remote service rejected/unavailable; callers revert their optimistic
   * local change on false so the UI never shows a phantom write.
   */
  const write = async (ops: readonly SettingsOp[]): Promise<boolean> => {
    if (!remoteAvailable) return false
    let lastError: unknown
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const answer = await remote.mutate(NS, ops, revision) as { ok?: boolean; value?: SettingsView; error?: unknown } | SettingsView | null | undefined
        if (answer !== null && typeof answer === 'object' && (answer as { ok?: unknown }).ok === false) {
          throw (answer as { error?: unknown }).error ?? new Error('settings/rejected')
        }
        const view = (answer !== null && typeof answer === 'object' && (answer as { ok?: unknown }).ok === true)
          ? (answer as { value?: SettingsView }).value
          : answer as SettingsView | null | undefined
        /* Only the revision is taken from the mutate response: adopting its
         * value would race local edits (and drop fields the Host does not
         * project) right after every successful write. */
        if (view !== null && view !== undefined && typeof view.revision === 'number') revision = view.revision
        return true
      } catch (error) {
        lastError = error
        const message = String((error as { message?: unknown } | null)?.message ?? error)
        if (attempt === 0 && /changed since it was read|revision/i.test(message)) {
          try {
            const view = await fetchView()
            if (view?.revision !== undefined) revision = view.revision
          } catch { /* keep the original error below */ }
          continue
        }
        break
      }
    }
    remoteAvailable = false
    console.warn('ui-custom: settings write rejected; the optimistic change was reverted', lastError)
    return false
  }
  /** Read this namespace's Host view (value + revision). */
  const fetchView = async (): Promise<{ ns?: string; revision?: number; value?: Record<string, unknown> } | undefined> => {
    const described = await remote.describe() as {
      ok?: boolean
      value?: { namespaces?: { ns?: string; revision?: number; value?: Record<string, unknown> }[] }
      namespaces?: { ns?: string; revision?: number; value?: Record<string, unknown> }[]
    } | null
    const namespaces = described?.ok === true
      ? described.value?.namespaces ?? []
      : described?.namespaces ?? []
    return namespaces.find(entry => entry.ns === NS)
  }
  const refresh = async (): Promise<void> => {
    try {
      const view = await fetchView()
      /* An absent namespace stays writable: the first write reports whether the
       * Host accepts it, which is a better probe than the describe snapshot. */
      if (view !== undefined) adopt(view)
    } catch (error) {
      remoteAvailable = false
      console.warn('ui-custom: settings service unavailable, using the loader config', error)
    }
  }
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw !== null) {
      const cached = JSON.parse(raw) as { explicit?: Record<string, unknown>; preset?: unknown } | null
      if (cached?.explicit !== undefined) {
        explicit = { ...explicitFrom(cached.explicit), ...explicit }
      }
      if (typeof cached?.preset === 'string' && cached.preset !== '') preset = resolvePreset(cached.preset)
      value = buildValue()
    }
  } catch { /* corrupt mirror: keep the loader config */ }
  void refresh()
  return {
    get value() {
      return value
    },
    getSnapshot: snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    async set(field, next) {
      const previous = { ...explicit }
      const reverted = isSame(defaultOf(field), next)
      if (reverted) delete explicit[field]
      else explicit[field] = next
      value = buildValue()
      mirror()
      emit()
      const ok = await write([{ op: reverted ? 'unset' : 'set', path: [field], value: next }])
      if (!ok) {
        explicit = previous
        value = buildValue()
        mirror()
        emit()
      }
      return ok
    },
    async unset(field) {
      const previous = { ...explicit }
      delete explicit[field]
      value = buildValue()
      mirror()
      emit()
      const ok = await write([{ op: 'unset', path: [field] }])
      if (!ok) {
        explicit = previous
        value = buildValue()
        mirror()
        emit()
      }
      return ok
    },
    /* One mutate() for a whole batch: parallel writes share a stale revision
     * and all but the first are rejected by the host. */
    async setMany(entries) {
      const previous = { ...explicit }
      const ops: SettingsOp[] = []
      for (const [field, next] of entries) {
        const reverted = isSame(defaultOf(field), next)
        if (reverted) delete explicit[field]
        else explicit[field] = next
        ops.push({ op: reverted ? 'unset' : 'set', path: [field], value: next })
      }
      value = buildValue()
      mirror()
      emit()
      const ok = await write(ops)
      if (!ok) {
        explicit = previous
        value = buildValue()
        mirror()
        emit()
      }
      return ok
    },
    async unsetMany(fields) {
      const previous = { ...explicit }
      for (const field of fields) delete explicit[field]
      value = buildValue()
      mirror()
      emit()
      const ok = await write(fields.map(field => ({ op: 'unset', path: [field] })))
      if (!ok) {
        explicit = previous
        value = buildValue()
        mirror()
        emit()
      }
      return ok
    },
  }
}
