/** 实时预览：迷你界面缩略图，随外观草稿即时变化（壁纸与渐变、暗色遮罩、各表面
 * 不透明度、玻璃档位、圆角与阴影、强调色、字体与字号缩放）。纯展示组件 —— 与预设
 * 缩略图共用同一套绘制模型（见 preset-preview.ts），所以两者与真实界面只会是同一
 * 种明暗与色相。 */
import type { CustomThemeConfig } from '../config.ts';
/** Mini interface mock reflecting the staged draft. */
export declare function AppearancePreview({ config, badgeLabel }: {
    config: CustomThemeConfig;
    badgeLabel: string;
}): import("react").JSX.Element;
//# sourceMappingURL=AppearancePreview.d.ts.map