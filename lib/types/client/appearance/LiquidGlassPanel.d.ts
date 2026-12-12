import { type LiquidGlassConfig } from '../liquid-glass/fields.ts';
import type { LiquidGlassKey } from './appearance-locales.ts';
/** Props supplied by the appearance section (the scope actions live in index.ts). */
export interface LiquidGlassPanelProps {
    /** The live settings value (material fields included). */
    liquid: Partial<LiquidGlassConfig> | undefined;
    /** Persist one material field; resolves false when the Host rejected it. */
    setLiquid: (field: string, value: boolean | number) => Promise<unknown> | void;
    /** Preview one material field without persisting it. */
    previewLiquid: (field: string, value: boolean | number) => void;
    /** Reset every material field to its default (material switches off). */
    resetLiquid: () => Promise<unknown> | void;
    /** Apply one material preset bundle. */
    applyLiquidPreset: (presetId: string) => Promise<unknown> | void;
    /** The appearance section's translator. */
    t: (key: LiquidGlassKey) => string;
}
/** Render the liquid-glass settings block. */
export declare function LiquidGlassPanel({ liquid, setLiquid, previewLiquid, resetLiquid, applyLiquidPreset, t, }: LiquidGlassPanelProps): import("react").JSX.Element;
//# sourceMappingURL=LiquidGlassPanel.d.ts.map