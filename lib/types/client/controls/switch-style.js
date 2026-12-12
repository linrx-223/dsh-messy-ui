/**
 * Live switch-appearance store. The settings scope is the source of truth, but
 * switches render inside several unrelated sections (motion / appearance /
 * markdown), so instead of threading the style through every inject face a
 * tiny external store mirrors `switchStyle` and notifies the shared switch.
 */
import { useSyncExternalStore } from 'react';
import { DEFAULT_SWITCH_STYLE, normalizeSwitchStyle, } from "../../shared.js";
let current = DEFAULT_SWITCH_STYLE;
const listeners = new Set();
/** Current switch appearance. */
export function getSwitchStyle() {
    return current;
}
/**
 * Update the store; unknown values fall back to the shipped default.
 * @param next - the value read from the settings scope.
 */
export function setSwitchStyle(next) {
    const style = normalizeSwitchStyle(next);
    if (style === current)
        return;
    current = style;
    for (const listener of [...listeners]) {
        try {
            listener();
        }
        catch { /* a subscriber failure is not ours */ }
    }
}
/**
 * Mirror the scope's `switchStyle` into the store.
 * @param source - the plugin settings scope.
 * @returns an unsubscribe function for the scope subscription.
 */
export function bindSwitchStyle(source) {
    const apply = (snapshot) => { setSwitchStyle(snapshot.value?.switchStyle); };
    apply(source.getSnapshot());
    return source.subscribe(apply);
}
/**
 * Subscribe one component to the current switch appearance.
 * @returns the style id, re-rendering when the user switches it.
 */
export function useSwitchStyle() {
    return useSyncExternalStore((listener) => {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    }, getSwitchStyle, getSwitchStyle);
}
//# sourceMappingURL=switch-style.js.map