import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
import type { UiCustomSection } from '../../shared.ts';
/** Props supplied by the motion section (the scope actions live in index.ts). */
export interface LiquidGlassPanelProps {
    /** The live ui-custom settings value (material fields included). */
    liquid: UiCustomSection | undefined;
    /** Persist one material field; resolves false when the Host rejected it. */
    setLiquid: (field: string, value: boolean | number) => Promise<unknown> | void;
    /** Preview one material field without persisting it. */
    previewLiquid: (field: string, value: boolean | number) => void;
    /** Reset every material field to its default (material switches off). */
    resetLiquid: () => Promise<unknown> | void;
    /** Apply one material preset bundle. */
    applyLiquidPreset: (presetId: string) => Promise<unknown> | void;
    /** The motion section's translator. */
    t: TranslateNS<'ui-custom.motion'>;
}
/** Render the liquid-glass settings block. */
export declare function LiquidGlassPanel({ liquid, setLiquid, previewLiquid, resetLiquid, applyLiquidPreset, t, }: LiquidGlassPanelProps): import("react").JSX.Element;
//# sourceMappingURL=LiquidGlassPanel.d.ts.map