/** Copy for the 动效 (Motion) settings section. */

/** Dictionary namespace owned by the motion surface. */
export const MOTION_NS = 'ui-custom.motion'

/** All motion section copy keys. */
export type MotionKey =
  | 'nav' | 'title' | 'intro'
  | 'presetTitle' | 'presetDesc'
  | 'presetFluid' | 'presetFluidDesc'
  | 'presetElegant' | 'presetElegantDesc'
  | 'presetMinimal' | 'presetMinimalDesc'
  | 'toggleTitle' | 'toggleDesc'
  | 'styleTitle' | 'styleDesc'
  | 'styleFadeUp' | 'styleFade' | 'styleRiseScale' | 'styleSlideIn' | 'styleBlurIn' | 'styleScaleIn'
  | 'sidebarStyleTitle' | 'sidebarStyleDesc' | 'styleSlideLeft' | 'styleExpand' | 'styleSlideDown'
  | 'sidebarToggleTitle' | 'sidebarToggleDesc'
  | 'selectionToggleTitle' | 'selectionToggleDesc'
  | 'newChatToggleTitle' | 'newChatToggleDesc'
  | 'newChatStyleTitle' | 'newChatStyleDesc'
  | 'styleReveal' | 'styleBloom' | 'styleZoom'
  | 'settingsToggleTitle' | 'settingsToggleDesc'
  | 'lgTitle' | 'lgIntro'
  | 'lgToggleTitle' | 'lgToggleDesc'
  | 'lgPresetTitle' | 'lgPresetDesc'
  | 'lgPresetClear' | 'lgPresetClearDesc'
  | 'lgPresetFrosted' | 'lgPresetFrostedDesc'
  | 'lgPresetThick' | 'lgPresetThickDesc'
  | 'lgSurfacesTitle' | 'lgSurfacesDesc'
  | 'lgSurface_dialog' | 'lgSurface_menu' | 'lgSurface_composer'
  | 'lgSurface_sidebar' | 'lgSurface_header' | 'lgSurface_code'
  | 'lgResetTitle' | 'lgResetDesc' | 'lgReset' | 'lgNote'
  | 'lgBaseTitle' | 'lgBaseDesc'
  | 'lgFillTitle' | 'lgFillDesc'
  | 'lgBlurTitle' | 'lgBlurDesc'
  | 'lgSatTitle' | 'lgSatDesc'
  | 'lgBrightTitle' | 'lgBrightDesc'
  | 'lgRhTitle' | 'lgRhDesc'
  | 'lgRaTitle' | 'lgRaDesc'
  | 'lgDispTitle' | 'lgDispDesc'
  | 'lgDepthTitle' | 'lgDepthDesc'
  | 'lgRimTitle' | 'lgRimDesc'
  | 'lgSheenTitle' | 'lgSheenDesc'
  | 'lgSpeedTitle' | 'lgSpeedDesc'
  | 'lgRadiusTitle' | 'lgRadiusDesc'
  | 'lgShadowTitle' | 'lgShadowDesc'
  | 'lgSaveFailed' | 'lgGroupMaterial' | 'lgGroupEdge' | 'lgGroupLight'

/** Simplified Chinese copy. */
export const zh: Record<MotionKey, string> = {
  nav: '动效',
  title: '动效',
  intro: '对话内容的入场动效。',
  presetTitle: '预设方案',
  presetDesc: '一键应用整套动效组合，无需逐项调试；应用后仍可自由微调。',
  presetFluid: '流畅',
  presetFluidDesc: '层叠上浮与滑动，明快活泼。',
  presetElegant: '优雅',
  presetElegantDesc: '柔和模糊与绽放，安静高级。',
  presetMinimal: '极简',
  presetMinimalDesc: '仅保留轻微淡入，近乎无感。',
  toggleTitle: '对话入场动效',
  toggleDesc: '载入或切换对话时，消息以动效出现，而不是瞬间跳出；关闭后恢复原生表现。',
  styleTitle: '动效样式',
  styleDesc: '选择对话内容出现的方式（关闭入场动效时不可用）。',
  styleFadeUp: '淡入上浮',
  styleFade: '轻柔淡入',
  styleRiseScale: '上浮放大',
  styleSlideIn: '右侧滑入',
  styleBlurIn: '模糊显影',
  styleScaleIn: '轻盈缩放',
  sidebarToggleTitle: '侧边栏动效',
  sidebarToggleDesc: '打开 Web 时侧边栏树逐项出现，展开工作区时对话框浮现。',
  sidebarStyleTitle: '侧边栏动效样式',
  sidebarStyleDesc: '侧边栏会话树的出现方式，与对话动效独立选择。',
  styleSlideLeft: '左侧滑入',
  styleExpand: '纵向展开',
  styleSlideDown: '自上而下',
  selectionToggleTitle: '选中框动效',
  selectionToggleDesc: '切换对话时，当前会话行描出常驻的选中框。',
  newChatToggleTitle: '新建对话动效',
  newChatToggleDesc: '新建对话时，欢迎界面和输入区淡入出现。',
  newChatStyleTitle: '新建对话动效样式',
  newChatStyleDesc: '新建对话时欢迎界面的出现方式。',
  styleReveal: '轻柔显影',
  styleBloom: '柔和绽放',
  styleZoom: '柔和缩放',
  settingsToggleTitle: '设置界面动效',
  settingsToggleDesc: '打开设置时面板从左下角向中间扩张，切换左侧标签时高亮与页面内容淡入；关闭后立即出现。',
  lgTitle: '液态玻璃',
  lgIntro: '把界面换成液态玻璃材质：边缘折射、色散、镜面高光与流动光泽，可逐项调节。背景保持原版深色。',
  lgToggleTitle: '启用液态玻璃',
  lgToggleDesc: '开启后接管所选界面的材质；关闭即恢复原样。',
  lgPresetTitle: '材质预设',
  lgPresetDesc: '一键套用一组参数，之后仍可逐项微调。',
  lgPresetClear: '清透',
  lgPresetClearDesc: '薄而通透，折射明显。',
  lgPresetFrosted: '磨砂',
  lgPresetFrostedDesc: '均衡的日常质感。',
  lgPresetThick: '厚重',
  lgPresetThickDesc: '厚玻璃，强折射与色散。',
  lgSurfacesTitle: '应用界面',
  lgSurfacesDesc: '选择哪些界面使用液态玻璃材质。',
  lgSurface_dialog: '弹窗',
  lgSurface_menu: '菜单',
  lgSurface_composer: '输入框',
  lgSurface_sidebar: '侧边栏',
  lgSurface_header: '顶栏',
  lgSurface_code: '代码块',
  lgResetTitle: '恢复默认',
  lgResetDesc: '把液态玻璃的全部参数还原为默认值。',
  lgReset: '恢复默认',
  lgNote: '折射与色散只作用于弹窗、菜单、输入框、侧边栏、顶栏；其余界面只做分层玻璃。容器圆角保持圆润，底图始终为原版深色。',
  lgBaseTitle: '通透度',
  lgBaseDesc: '0 = 保持原版深色底色；数值越大，界面底层越通透，玻璃后的内容越明显。',
  lgFillTitle: '玻璃厚度',
  lgFillDesc: '玻璃本体的填充浓度。',
  lgBlurTitle: '模糊',
  lgBlurDesc: '背景虚化半径。',
  lgSatTitle: '饱和度',
  lgSatDesc: '背景颜色被玻璃提纯的程度。',
  lgBrightTitle: '亮度',
  lgBrightDesc: '玻璃整体的明暗。',
  lgRhTitle: '折射高度',
  lgRhDesc: '边缘折射带的宽度，对应参考库的 refractionHeight。',
  lgRaTitle: '折射强度',
  lgRaDesc: '边缘把背景推开多远，对应参考库的 refractionAmount。',
  lgDispTitle: '色散',
  lgDispDesc: '红蓝通道分离强度，对应参考库的 chromaticAberration。',
  lgDepthTitle: '深度效应',
  lgDepthDesc: '底部内阴影，模拟玻璃厚度。',
  lgRimTitle: '镜面高光',
  lgRimDesc: '边缘高光强度。',
  lgSheenTitle: '流动光泽',
  lgSheenDesc: '液面高光强度。',
  lgSpeedTitle: '流动速度',
  lgSpeedDesc: '液面高光移动一周的秒数，越小越快。',
  lgRadiusTitle: '圆角',
  lgRadiusDesc: '弹窗、菜单、输入框的玻璃圆角半径；24px 接近原版观感。',
  lgShadowTitle: '投影',
  lgShadowDesc: '容器在背景上的投影强度。',
  lgSaveFailed: '有个参数没能写入设置，请重试。',
  lgGroupMaterial: '材质',
  lgGroupEdge: '边缘',
  lgGroupLight: '光影',
}

/** English copy. */
export const en: Record<MotionKey, string> = {
  nav: 'Motion',
  title: 'Motion',
  intro: 'Entrance motion for conversation content.',
  presetTitle: 'Presets',
  presetDesc: 'Apply a complete motion combo in one click — no per-option tuning; every value stays editable afterwards.',
  presetFluid: 'Fluid',
  presetFluidDesc: 'Cascading rise and slide — bright and lively.',
  presetElegant: 'Elegant',
  presetElegantDesc: 'Soft blur and bloom — quiet and refined.',
  presetMinimal: 'Minimal',
  presetMinimalDesc: 'Barely-there fades only — almost imperceptible.',
  toggleTitle: 'Conversation entrance motion',
  toggleDesc: 'Messages arrive with a motion effect when a conversation loads or switches, instead of popping in at once; off = stock behavior.',
  styleTitle: 'Motion style',
  styleDesc: 'How conversation content arrives (unavailable while entrance motion is off).',
  styleFadeUp: 'Fade up',
  styleFade: 'Gentle fade',
  styleRiseScale: 'Rise & scale',
  styleSlideIn: 'Slide in',
  styleBlurIn: 'Blur in',
  styleScaleIn: 'Gentle scale',
  sidebarToggleTitle: 'Sidebar motion',
  sidebarToggleDesc: 'The sidebar tree cascades in on web load; workspace rows fade in when their group expands.',
  sidebarStyleTitle: 'Sidebar motion style',
  sidebarStyleDesc: 'How the sidebar session tree arrives — independent of the transcript style.',
  styleSlideLeft: 'Slide in from left',
  styleExpand: 'Expand',
  styleSlideDown: 'Drop in',
  selectionToggleTitle: 'Selection box',
  selectionToggleDesc: 'Trace a persistent selection box on the active conversation row when switching.',
  newChatToggleTitle: 'New conversation motion',
  newChatToggleDesc: "A brand-new conversation's welcome dialog and composer fade in.",
  newChatStyleTitle: 'New conversation style',
  newChatStyleDesc: 'How the welcome dialog of a brand-new conversation arrives.',
  styleReveal: 'Soft reveal',
  styleBloom: 'Gentle bloom',
  styleZoom: 'Soft zoom',
  settingsToggleTitle: 'Settings motion',
  settingsToggleDesc: 'The settings dialog expands from the lower-left, nav highlight and page content fade in on switch; off = instant appearance.',
  lgTitle: 'Liquid glass',
  lgIntro: 'Swap surfaces for a liquid-glass material: edge refraction, dispersion, specular rim and a moving sheen. The stock dark background is kept.',
  lgToggleTitle: 'Enable liquid glass',
  lgToggleDesc: 'Takes over the selected surfaces; off restores the stock look.',
  lgPresetTitle: 'Material presets',
  lgPresetDesc: 'Apply a full set of values in one click; every value stays editable.',
  lgPresetClear: 'Clear',
  lgPresetClearDesc: 'Thin and transparent, pronounced refraction.',
  lgPresetFrosted: 'Frosted',
  lgPresetFrostedDesc: 'Balanced everyday material.',
  lgPresetThick: 'Thick',
  lgPresetThickDesc: 'Heavy glass, strong refraction and dispersion.',
  lgSurfacesTitle: 'Surfaces',
  lgSurfacesDesc: 'Choose which surfaces use the liquid-glass material.',
  lgSurface_dialog: 'Dialogs',
  lgSurface_menu: 'Menus',
  lgSurface_composer: 'Composer',
  lgSurface_sidebar: 'Sidebar',
  lgSurface_header: 'Header',
  lgSurface_code: 'Code blocks',
  lgResetTitle: 'Reset',
  lgResetDesc: 'Restore every liquid-glass value to its default.',
  lgReset: 'Reset',
  lgNote: 'Refraction and dispersion apply to dialogs, menus, the composer, the sidebar and the header only. The backdrop stays the stock dark one.',
  lgBaseTitle: 'Translucency',
  lgBaseDesc: '0 keeps the stock dark base; higher values let more of the underlying content through the glass.',
  lgFillTitle: 'Glass thickness',
  lgFillDesc: 'Opacity of the glass body itself.',
  lgBlurTitle: 'Blur',
  lgBlurDesc: 'Backdrop blur radius.',
  lgSatTitle: 'Saturation',
  lgSatDesc: 'How strongly the backdrop colour is enriched.',
  lgBrightTitle: 'Brightness',
  lgBrightDesc: 'Overall lightness of the glass.',
  lgRhTitle: 'Refraction height',
  lgRhDesc: 'Width of the edge refraction band (refractionHeight in the reference library).',
  lgRaTitle: 'Refraction amount',
  lgRaDesc: 'How far the edge pushes the backdrop (refractionAmount in the reference library).',
  lgDispTitle: 'Dispersion',
  lgDispDesc: 'Red/blue channel split (chromaticAberration in the reference library).',
  lgDepthTitle: 'Depth effect',
  lgDepthDesc: 'Inner bottom shadow that suggests glass thickness.',
  lgRimTitle: 'Specular rim',
  lgRimDesc: 'Strength of the bright edge highlight.',
  lgSheenTitle: 'Sheen',
  lgSheenDesc: 'Strength of the moving liquid highlight.',
  lgSpeedTitle: 'Sheen speed',
  lgSpeedDesc: 'Seconds per sheen cycle; smaller is faster.',
  lgRadiusTitle: 'Corner radius',
  lgRadiusDesc: 'Corner radius of the dialog, menu and composer glass; 24px is close to stock.',
  lgShadowTitle: 'Drop shadow',
  lgShadowDesc: 'Strength of the shadow cast on the backdrop.',
  lgSaveFailed: 'A value was not written to the settings. Please try again.',
  lgGroupMaterial: 'Material',
  lgGroupEdge: 'Edge',
  lgGroupLight: 'Light',
}

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The motion settings-section copy. */
    motion: MotionKey
    /** The registered (collision-free) namespace string. */
    'ui-custom.motion': MotionKey
  }
}
