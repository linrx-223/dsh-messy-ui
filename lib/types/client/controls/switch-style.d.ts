import { type SwitchStyle, type UiCustomSection } from '../../shared.ts';
/** Minimal settings-scope face the store needs (see settings-scope.ts). */
interface SwitchStyleSource {
    getSnapshot(): {
        value: UiCustomSection;
    };
    subscribe(listener: (snapshot: {
        value: UiCustomSection;
    }) => void): () => void;
}
/** Current switch appearance. */
export declare function getSwitchStyle(): SwitchStyle;
/**
 * Update the store; unknown values fall back to the shipped default.
 * @param next - the value read from the settings scope.
 */
export declare function setSwitchStyle(next: unknown): void;
/**
 * Mirror the scope's `switchStyle` into the store.
 * @param source - the plugin settings scope.
 * @returns an unsubscribe function for the scope subscription.
 */
export declare function bindSwitchStyle(source: SwitchStyleSource): () => void;
/**
 * Subscribe one component to the current switch appearance.
 * @returns the style id, re-rendering when the user switches it.
 */
export declare function useSwitchStyle(): SwitchStyle;
export {};
//# sourceMappingURL=switch-style.d.ts.map