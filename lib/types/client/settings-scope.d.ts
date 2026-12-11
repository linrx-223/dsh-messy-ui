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
import { type CustomThemeConfig } from './config.ts';
import { type UiCustomSection } from '../shared.ts';
/** One settings mutation op (Host settings service protocol). */
export interface SettingsOp {
    op: 'set' | 'unset';
    path: [string];
    value?: unknown;
}
/** A Host settings view for one namespace. */
export interface SettingsView {
    revision?: number;
    value?: Record<string, unknown>;
}
/** The Host settings remote face this scope needs. */
export interface SettingsRemote {
    describe(): Promise<unknown>;
    mutate(ns: string, ops: readonly SettingsOp[], revision?: number): Promise<unknown>;
}
/** Snapshot shape consumed by the settings-section hooks. */
export interface SettingsSnapshot {
    status: 'ready';
    value: UiCustomSection;
    /** Whether the section accepts writes (the Host document is writable). */
    writable: boolean;
    /** Raw explicit user layer (absent here: the Host document is the source). */
    user?: Partial<UiCustomSection>;
}
/** The plugin settings scope (set / unset + the batch forms the panel needs). */
export interface PluginSettingsScope {
    readonly value: UiCustomSection;
    getSnapshot(): SettingsSnapshot;
    subscribe(listener: (snapshot: SettingsSnapshot) => void): () => void;
    /** Resolves true when the Host accepted the write, false when it was rejected. */
    set(field: string, next: unknown): Promise<boolean>;
    unset(field: string): Promise<boolean>;
    setMany(entries: readonly (readonly [string, unknown])[]): Promise<boolean>;
    unsetMany(fields: readonly string[]): Promise<boolean>;
}
/**
 * Create the settings scope over the Host settings remote.
 * @param remote - the `ctx.remote.settings` face.
 * @param config - the loader-layer config (initial explicit values).
 * @returns the scope handle.
 */
export declare function createSettingsScope(remote: SettingsRemote, config?: Partial<CustomThemeConfig>): PluginSettingsScope;
//# sourceMappingURL=settings-scope.d.ts.map