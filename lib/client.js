window.__ModuleLoader__.load({
	id: "@linrx-223/dsh-messy-ui",
	factory: (require) => {
var module = { exports: {} };
var exports = module.exports;
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
//#region rolldown:runtime
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));

//#endregion
const react = __toESM(require("react"));
const __deepseek_ai_dsh_client_ui_primitives = __toESM(require("@deepseek-ai/dsh-client-ui-primitives"));
const react_jsx_runtime = __toESM(require("react/jsx-runtime"));
const react_dom = __toESM(require("react-dom"));

//#region src/client/usage-overlay.ts
const state$1 = {
	visible: false,
	listeners: new Set()
};
const notify$1 = () => {
	for (const listener of [...state$1.listeners]) listener();
};
/** HostObservable<boolean> face the overlay entry binds. */
const usageOverlay = {
	getSnapshot: () => state$1.visible,
	subscribe: (listener) => {
		state$1.listeners.add(listener);
		return () => state$1.listeners.delete(listener);
	},
	toggle: () => {
		state$1.visible = !state$1.visible;
		notify$1();
	},
	close: () => {
		if (!state$1.visible) return;
		state$1.visible = false;
		notify$1();
	}
};

//#endregion
//#region src/client/actions.ts
const faces = (ctx) => ctx;
/** Resolve the current session's advisory model directory; null when unusable. */
async function currentSessionModels(ctx) {
	const sessionId = ctx.sessions.list.getSnapshot().current;
	if (sessionId === void 0) return null;
	if (ctx.sessions.subagentAddress(sessionId) !== void 0) return null;
	const api = faces(ctx).connection?.api.sessions;
	if (api === void 0) return null;
	const { result } = await api.models({ sessionId });
	if (!result.ok) return null;
	return {
		sessionId,
		api,
		current: result.value.current,
		groups: result.value.groups
	};
}
/**
* Cycle to the next model in the session's catalog (wraps around; new model
* starts at its own default reasoning effort).
* @param ctx - client context with connection/sessions services.
*/
async function switchModel(ctx) {
	const models = await currentSessionModels(ctx);
	if (models === null) return;
	const flat = models.groups.flatMap((group) => group.models.map((model) => ({
		provider: group.id,
		model: model.id,
		defaultEffort: model.reasoning?.defaultEffort
	})));
	if (flat.length === 0) return;
	const index = flat.findIndex((entry) => entry.provider === models.current.provider && entry.model === models.current.model);
	const next = flat[(index + 1) % flat.length];
	await models.api.selectModel({
		sessionId: models.sessionId,
		provider: next.provider,
		model: next.model,
		...next.defaultEffort === void 0 ? {} : { reasoningEffort: next.defaultEffort }
	});
}
/**
* Cycle the current model's reasoning effort through its advertised efforts
* (off → … → max, wrapping; a model without efforts is left untouched).
* @param ctx - client context with connection/sessions services.
*/
async function cycleThinking(ctx) {
	const models = await currentSessionModels(ctx);
	if (models === null) return;
	for (const group of models.groups) for (const model of group.models) {
		if (model.id !== models.current.model || group.id !== models.current.provider) continue;
		const efforts = model.reasoning?.efforts ?? [];
		if (efforts.length === 0) return;
		const ids = efforts.map((effort) => effort.id);
		const currentIndex = ids.indexOf(models.current.reasoningEffort ?? model.reasoning?.defaultEffort ?? "");
		const nextId = ids[(currentIndex + 1) % ids.length];
		await models.api.selectModel({
			sessionId: models.sessionId,
			provider: models.current.provider,
			model: models.current.model,
			reasoningEffort: nextId
		});
		return;
	}
}
/**
* The current session's model catalog as flat selectable options (empty when
* there is no session, no connection, or the catalog is unavailable).
* @param ctx - client context with connection/sessions services.
* @returns provider/model options for the settings UI.
*/
async function modelCatalogOptions(ctx) {
	const models = await currentSessionModels(ctx);
	if (models === null) return [];
	return models.groups.flatMap((group) => group.models.map((model) => ({
		provider: group.id,
		model: model.id,
		label: `${group.id} / ${model.id}`
	})));
}
/**
* Jump to a specific model in the session's catalog (one-to-one model
* shortcut). The model's advertised default reasoning effort rides along when
* the catalog declares one.
* @param ctx - client context with connection/sessions services.
* @param provider - catalog provider (group) id.
* @param model - catalog model id within the provider.
*/
async function selectModelDirect(ctx, provider, model) {
	const models = await currentSessionModels(ctx);
	if (models === null) return;
	const entry = models.groups.find((group) => group.id === provider)?.models.find((candidate) => candidate.id === model);
	if (entry === void 0) return;
	await models.api.selectModel({
		sessionId: models.sessionId,
		provider,
		model,
		...entry.reasoning?.defaultEffort === void 0 ? {} : { reasoningEffort: entry.reasoning.defaultEffort }
	});
}
/**
* Start a new conversation (same action as the sidebar's New Session button).
* The optional default-workspace shortcut target routes the new conversation
* into that workspace; without one the workspaces service inherits the
* current session's workspace / recency projection.
* @param ctx - client context with the workspaces service.
* @param shortcuts - the active shortcut config (for the default workspace).
*/
function newConversation(ctx, shortcuts) {
	faces(ctx).workspaces?.startSession(shortcuts?.defaultWorkspace || void 0);
}
/** All dispatcher actions (sendMessage/newline are composer remaps, not dispatcher actions). */
const SHORTCUT_HANDLERS = {
	newConversation,
	switchModel,
	cycleThinking,
	usagePanel: () => {
		usageOverlay.toggle();
	}
};

//#endregion
//#region src/client/shortcuts.ts
/**
* All actions, in config/settings order. `sendMessage` / `newline` are
* composer-input remaps (handled by the composer listener), not dispatcher
* actions — the dispatcher iterates SHORTCUT_HANDLERS' keys instead.
*/
const SHORTCUT_ACTIONS = [
	"newConversation",
	"switchModel",
	"cycleThinking",
	"sendMessage",
	"newline",
	"usagePanel"
];
/** Named key tokens → the `event.key` value they represent. */
const NAMED_KEYS = {
	space: " ",
	enter: "Enter",
	esc: "Escape",
	escape: "Escape",
	tab: "Tab",
	backspace: "Backspace",
	delete: "Delete",
	up: "ArrowUp",
	down: "ArrowDown",
	left: "ArrowLeft",
	right: "ArrowRight",
	arrowup: "ArrowUp",
	arrowdown: "ArrowDown",
	arrowleft: "ArrowLeft",
	arrowright: "ArrowRight",
	home: "Home",
	end: "End",
	pageup: "PageUp",
	pagedown: "PageDown",
	insert: "Insert"
};
const MODIFIER_TOKENS = new Set([
	"mod",
	"cmd",
	"ctrl",
	"control",
	"meta",
	"super",
	"win"
]);
const ALT_TOKENS = new Set(["alt", "option"]);
const SHIFT_TOKENS = new Set(["shift"]);
/**
* Parse a key-combo spec into a normalized {@link KeyCombo}.
* @param spec - e.g. 'Mod+Shift+N'; '' / undefined / malformed → null (disabled).
* @returns the parsed combo, or null.
*/
function parseKeyCombo(spec) {
	if (spec === void 0) return null;
	const tokens = spec.split("+").map((token) => token.trim().toLowerCase()).filter((token) => token !== "");
	if (tokens.length === 0) return null;
	let mod = false;
	let alt = false;
	let shift = false;
	let keyToken;
	for (const token of tokens) {
		if (MODIFIER_TOKENS.has(token)) {
			mod = true;
			continue;
		}
		if (ALT_TOKENS.has(token)) {
			alt = true;
			continue;
		}
		if (SHIFT_TOKENS.has(token)) {
			shift = true;
			continue;
		}
		if (keyToken !== void 0) return null;
		keyToken = token;
	}
	if (keyToken === void 0) return null;
	if (keyToken.length === 1) {
		const key = keyToken.toLowerCase();
		if (!/^[a-z0-9]$/.test(key)) return null;
		return {
			mod,
			alt,
			shift,
			key
		};
	}
	const named = NAMED_KEYS[keyToken];
	if (named !== void 0) return {
		mod,
		alt,
		shift,
		key: named
	};
	if (/^f([1-9]|1[0-9]|2[0-4])$/.test(keyToken)) return {
		mod,
		alt,
		shift,
		key: keyToken.toUpperCase()
	};
	return null;
}
/**
* Whether a keyboard event matches a parsed combo. Modifier matching is
* strict: unspecified modifiers must be released (Mod matches Ctrl or Meta).
* @param combo - parsed combo.
* @param event - the keyboard event (minimal structural type for tests).
*/
function matchesKeyCombo(combo, event) {
	const modPressed = event.ctrlKey || event.metaKey;
	if (combo.mod ? !modPressed : modPressed) return false;
	if (combo.alt !== event.altKey) return false;
	if (combo.shift !== event.shiftKey) return false;
	return event.key === combo.key;
}
/** Build the action → parsed-combo lookup for a normalized shortcuts config. */
function buildShortcutMap(shortcuts) {
	return {
		newConversation: parseKeyCombo(shortcuts.newConversation),
		switchModel: parseKeyCombo(shortcuts.switchModel),
		cycleThinking: parseKeyCombo(shortcuts.cycleThinking),
		sendMessage: parseKeyCombo(shortcuts.sendMessage),
		newline: parseKeyCombo(shortcuts.newline),
		usagePanel: parseKeyCombo(shortcuts.usagePanel)
	};
}
/** Whether the combo is non-null (i.e. the action is enabled). */
function comboEnabled(combo) {
	return combo !== null;
}
/**
* Whether a keydown target is an editable field (input/textarea/contenteditable).
* Plain-letter combos are suppressed there so typing is never hijacked; combos
* carrying Mod (Ctrl/Meta) still fire (standard editor behavior).
*/
function isEditableTarget(target) {
	if (target === null || !(target instanceof HTMLElement)) return false;
	const element = target;
	return element.isContentEditable || element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.tagName === "SELECT";
}
/** Modifier-only event.key values (a lone press records nothing). */
const MODIFIER_EVENT_KEYS = new Set([
	"Control",
	"Shift",
	"Alt",
	"Meta"
]);
/**
* Map a pressed `event.key` to its combo token ('n', 'space', 'arrowup',
* 'f5', …). Returns null for modifier-only or unknown keys.
* @param eventKey - the keyboard event's key value.
*/
function keyToToken(eventKey) {
	if (MODIFIER_EVENT_KEYS.has(eventKey)) return null;
	if (eventKey === " ") return "space";
	if (eventKey.length === 1) return eventKey.toLowerCase();
	const lower = eventKey.toLowerCase();
	for (const [token, key] of Object.entries(NAMED_KEYS)) if (key === eventKey) return token;
	if (/^f([1-9]|1[0-9]|2[0-4])$/i.test(eventKey)) return lower;
	return null;
}
/**
* Build a combo spec from a keydown event (for the settings recorder).
* Modifier-only presses (e.g. pressing Ctrl alone) return null — the recorder
* waits for the actual key.
* @param event - the keyboard event.
* @returns a combo spec like 'Mod+Alt+N', or null.
*/
function specFromEvent(event) {
	const key = keyToToken(event.key);
	if (key === null) return null;
	return `${event.ctrlKey || event.metaKey ? "Mod+" : ""}${event.altKey ? "Alt+" : ""}${event.shiftKey ? "Shift+" : ""}${key}`;
}
/**
* Decide how an Enter keydown in the composer textarea should be handled
* given the user's send/newline bindings.
*
* The composer's native behavior is: plain Enter (no Shift/Alt) submits,
* Shift+Enter (no Ctrl/Meta/Alt) inserts a newline. The remapper only acts
* when the user rebinds one of those gestures away from its native form:
*   - a user send combo that isn't native Enter → remap to native send;
*   - a user newline combo that isn't native Shift+Enter → remap to newline;
*   - a native gesture whose default was rebound → suppress it;
*   - otherwise → null (let the composer handle it natively).
* Send wins over newline when both bindings match one gesture. Compositions
* (IME) are never remapped.
* @param sendCombo - parsed sendMessage combo (null = default).
* @param newlineCombo - parsed newline combo (null = default).
* @param event - the Enter keydown (structural type for tests).
* @returns the remap decision.
*/
function composerRemapDecision(sendCombo, newlineCombo, event) {
	if (event.isComposing) return null;
	if (event.key !== "Enter") return null;
	const nativeSend = !event.shiftKey && !event.altKey;
	const nativeNewline = event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey;
	const sendIsNative = sendCombo !== null && !sendCombo.mod && !sendCombo.shift && !sendCombo.alt && sendCombo.key === "Enter";
	const newlineIsNative = newlineCombo !== null && newlineCombo.key === "Enter" && newlineCombo.shift && !newlineCombo.mod && !newlineCombo.alt;
	const isUserSend = sendCombo !== null && matchesKeyCombo(sendCombo, event);
	const isUserNewline = newlineCombo !== null && matchesKeyCombo(newlineCombo, event);
	if (isUserSend) return sendIsNative ? null : "send";
	if (isUserNewline && !newlineIsNative) return "newline";
	if (nativeSend && sendCombo !== null && !sendIsNative) return "suppress";
	if (nativeNewline && newlineCombo !== null && !newlineIsNative) return "suppress";
	return null;
}

//#endregion
//#region src/client/liquid-glass/fields.ts
/**
* Liquid-glass material: field contract + defaults.
*
* Pure (no DOM, no React) so both the host schema defaults, the client
* normalizer, the DOM applier and the settings panel share one source of
* truth. Visual language ported from Kyant0/AndroidLiquidGlass: a rounded
* glass body with blurred/saturated backdrop, edge refraction (SDF
* displacement), chromatic dispersion, specular rim, moving sheen and a
* depth darkening.
*/
/** Root attribute that gates the whole material. */
const LG_FLAG = "data-dsu-lg";
/** Every surface that can take the material. `lens` marks the surfaces that
* also get real edge refraction (they are static, so the per-element filter
* cost is bounded); the others only get the layered CSS material. `layer`
* paints the material on a z-index:-1 ::before layer instead of the element
* itself — a `backdrop-filter` on the element becomes the containing block for
* its `position: fixed` descendants (the sidebar's collapse toggle rides on
* that and must stay viewport-fixed). */
const LG_SURFACES = [
	{
		key: "dialog",
		field: "liquidGlassSurfaceDialog",
		sel: ["[role=dialog]"],
		pseudo: true,
		lens: true,
		defaultOn: true
	},
	{
		key: "menu",
		field: "liquidGlassSurfaceMenu",
		sel: ["[role=menu]"],
		pseudo: true,
		lens: true,
		defaultOn: true
	},
	{
		key: "composer",
		field: "liquidGlassSurfaceComposer",
		sel: ["[class*='_composerSeat'] [class*='_card']"],
		pseudo: true,
		lens: true,
		defaultOn: true
	},
	{
		key: "sidebar",
		field: "liquidGlassSurfaceSidebar",
		sel: ["[class*='_sidebarCol']"],
		pseudo: false,
		lens: true,
		defaultOn: false,
		layer: true
	},
	{
		key: "header",
		field: "liquidGlassSurfaceHeader",
		sel: ["[class*='_centerCol'] header"],
		pseudo: false,
		lens: true,
		defaultOn: false
	},
	{
		key: "code",
		field: "liquidGlassSurfaceCode",
		sel: ["[class*='_fenceSeat'] [class*='_block']"],
		pseudo: false,
		lens: false,
		defaultOn: false
	}
];
/** Numeric knobs: field → [min, max, fallback].
* Fallbacks follow the reference library's `lens(12dp, 24dp)`, its
* `blur(2dp) + saturate(1.5)` vibrancy and its absence of a brightness pass;
* the band:displacement ratio of 1:2 is what compresses the edge. */
const LG_NUMBERS = {
	liquidGlassBase: [
		0,
		100,
		0
	],
	liquidGlassFill: [
		0,
		60,
		10
	],
	liquidGlassBlur: [
		0,
		60,
		2
	],
	liquidGlassSaturate: [
		100,
		300,
		150
	],
	liquidGlassBrightness: [
		80,
		140,
		100
	],
	liquidGlassRefractionHeight: [
		0,
		48,
		12
	],
	liquidGlassRefractionAmount: [
		0,
		40,
		24
	],
	liquidGlassDispersion: [
		0,
		10,
		0
	],
	liquidGlassRim: [
		0,
		100,
		60
	],
	liquidGlassSheen: [
		0,
		100,
		0
	],
	liquidGlassSheenSpeed: [
		4,
		30,
		22
	],
	liquidGlassRadius: [
		8,
		40,
		24
	],
	liquidGlassShadow: [
		0,
		100,
		60
	]
};
/** Every settings field the material owns (drives reset + host preservation). */
const LG_FIELDS = [
	"liquidGlassEnabled",
	"liquidGlassDepth",
	...Object.keys(LG_NUMBERS),
	...LG_SURFACES.map((surface) => surface.field)
];
/** Shipped material defaults (the master switch is off until the user opts in). */
const LIQUID_GLASS_DEFAULTS = {
	liquidGlassEnabled: false,
	liquidGlassDepth: true,
	liquidGlassBase: 0,
	liquidGlassFill: 10,
	liquidGlassBlur: 2,
	liquidGlassSaturate: 150,
	liquidGlassBrightness: 100,
	liquidGlassRefractionHeight: 12,
	liquidGlassRefractionAmount: 24,
	liquidGlassDispersion: 0,
	liquidGlassRim: 60,
	liquidGlassSheen: 0,
	liquidGlassSheenSpeed: 22,
	liquidGlassRadius: 24,
	liquidGlassShadow: 60,
	liquidGlassSurfaceDialog: true,
	liquidGlassSurfaceMenu: true,
	liquidGlassSurfaceComposer: true,
	liquidGlassSurfaceSidebar: false,
	liquidGlassSurfaceHeader: false,
	liquidGlassSurfaceCode: false
};
/** Material presets: one click applies a coherent bundle. Every bundle keeps
* the reference band:displacement ratio of 1:2 — a band wider than the
* displacement is what turns the fold back into a smear. */
const LG_PRESETS = [
	{
		id: "clear",
		values: {
			liquidGlassBase: 0,
			liquidGlassFill: 6,
			liquidGlassBlur: 2,
			liquidGlassSaturate: 160,
			liquidGlassBrightness: 100,
			liquidGlassRefractionHeight: 12,
			liquidGlassRefractionAmount: 24,
			liquidGlassDispersion: 0,
			liquidGlassRim: 75,
			liquidGlassSheen: 45,
			liquidGlassSheenSpeed: 9,
			liquidGlassRadius: 26,
			liquidGlassShadow: 45
		}
	},
	{
		id: "frosted",
		values: {
			liquidGlassBase: 20,
			liquidGlassFill: 10,
			liquidGlassBlur: 3,
			liquidGlassSaturate: 150,
			liquidGlassBrightness: 100,
			liquidGlassRefractionHeight: 12,
			liquidGlassRefractionAmount: 20,
			liquidGlassDispersion: 0,
			liquidGlassRim: 60,
			liquidGlassSheen: 25,
			liquidGlassSheenSpeed: 22,
			liquidGlassRadius: 24,
			liquidGlassShadow: 60
		}
	},
	{
		id: "thick",
		values: {
			liquidGlassBase: 35,
			liquidGlassFill: 16,
			liquidGlassBlur: 6,
			liquidGlassSaturate: 170,
			liquidGlassBrightness: 100,
			liquidGlassRefractionHeight: 14,
			liquidGlassRefractionAmount: 28,
			liquidGlassDispersion: 6,
			liquidGlassRim: 85,
			liquidGlassSheen: 35,
			liquidGlassSheenSpeed: 16,
			liquidGlassRadius: 30,
			liquidGlassShadow: 80
		}
	}
];
/** Clamp a number into [lo, hi], falling back when absent/non-finite. */
const clamp = (value, lo, hi, fallback) => {
	const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
	return Math.min(hi, Math.max(lo, n));
};
/**
* Coerce/clamp every material field. Pure.
* @param raw - any settings-shaped object (missing fields take the defaults).
* @returns a normalized material config.
*/
function normalizeLiquidGlass(raw) {
	const source = typeof raw === "object" && raw !== null ? raw : {};
	const out = { ...LIQUID_GLASS_DEFAULTS };
	out.liquidGlassEnabled = source.liquidGlassEnabled === true;
	out.liquidGlassDepth = source.liquidGlassDepth !== false;
	for (const [field, range] of Object.entries(LG_NUMBERS)) out[field] = clamp(source[field], range[0], range[1], range[2]);
	for (const surface of LG_SURFACES) out[surface.field] = typeof source[surface.field] === "boolean" ? source[surface.field] : surface.defaultOn;
	return out;
}

//#endregion
//#region src/shared.ts
/** Settings namespace owned by ui-custom (runtime-editable section). */
const UI_CUSTOM_SETTINGS_NS = "ui-custom";
/**
* Individually selectable plugin features. The loader config's `features`
* field is a whitelist: absent or empty = every feature mounts (backward
* compatible); present = only the listed features register. Each feature
* owns its settings rows / pages, so an unlisted feature is simply absent
* from the Settings surface and the DOM.
*/
const FEATURES = [
	"history",
	"markdown",
	"appearance",
	"marketplace",
	"shortcuts",
	"usage",
	"motion"
];
/** Where the floating history strip can sit relative to the conversation. */
const HISTORY_POSITIONS = [
	"left",
	"right",
	"off"
];
/** One selectable conversation entrance-motion style. */
const MOTION_STYLES = [
	"fade-up",
	"fade",
	"rise-scale",
	"slide-in",
	"blur-in",
	"scale-in"
];
/** Default entrance style when the user-settings document has no override. */
const DEFAULT_MOTION_STYLE = "fade-up";
/** Guard for a MotionStyle value (unknown ids fall back to the default). */
const isMotionStyle = (value) => typeof value === "string" && MOTION_STYLES.includes(value);
/**
* Selectable sidebar entrance-motion styles. The sidebar is a horizontal
* rail, so its motion is horizontal (slide from the screen edge) or a plain
* cross-fade — deliberately distinct from the transcript's vertical styles.
* The tree rows also suit a drop-in (slide-down) or a vertical unfold
* (expand), both of which read as rows settling into the list.
*/
const SIDEBAR_MOTION_STYLES = [
	"slide-left",
	"fade",
	"expand",
	"slide-down"
];
/**
* Selectable new-conversation entrance styles. The welcome dialog is a LARGE
* surface, so its motion is deliberately gentler than the transcript's:
* slower (420ms), barely-there travel (4px) and no pronounced scaling or
* sideways slides — a large block moving visibly reads as mechanical.
* `zoom` keeps the same discipline: a whisper-quiet scale with no travel.
*/
const NEW_CHAT_MOTION_STYLES = [
	"reveal",
	"fade",
	"bloom",
	"zoom"
];
/** Default new-conversation style when the user-settings document has no override. */
const DEFAULT_NEW_CHAT_MOTION_STYLE = "reveal";
/** Guard for a NewChatMotionStyle value (unknown ids fall back to the default). */
const isNewChatMotionStyle = (value) => typeof value === "string" && NEW_CHAT_MOTION_STYLES.includes(value);
/** Default sidebar style when the user-settings document has no override. */
const DEFAULT_SIDEBAR_MOTION_STYLE = "slide-left";
/** Guard for a SidebarMotionStyle value (unknown ids fall back to the default). */
const isSidebarMotionStyle = (value) => typeof value === "string" && SIDEBAR_MOTION_STYLES.includes(value);
/**
* The three curated motion presets, in display order. Personality:
* fluid — a lively cascade (rise-scale rows, sliding sidebar, everything on);
* elegant — a quiet high-end feel (soft blur, plain sidebar fade, bloom);
* minimal — barely-there fades with the selection box and settings motion off.
*/
const MOTION_PRESETS = [
	{
		id: "fluid",
		config: {
			motionEnabled: true,
			motionStyle: "rise-scale",
			sidebarMotionEnabled: true,
			sidebarMotionStyle: "slide-left",
			selectionMotionEnabled: true,
			newChatMotionEnabled: true,
			newChatMotionStyle: "reveal",
			settingsMotionEnabled: true
		}
	},
	{
		id: "elegant",
		config: {
			motionEnabled: true,
			motionStyle: "blur-in",
			sidebarMotionEnabled: true,
			sidebarMotionStyle: "fade",
			selectionMotionEnabled: true,
			newChatMotionEnabled: true,
			newChatMotionStyle: "bloom",
			settingsMotionEnabled: true
		}
	},
	{
		id: "minimal",
		config: {
			motionEnabled: true,
			motionStyle: "fade",
			sidebarMotionEnabled: true,
			sidebarMotionStyle: "fade",
			selectionMotionEnabled: false,
			newChatMotionEnabled: true,
			newChatMotionStyle: "fade",
			settingsMotionEnabled: false
		}
	}
];
/** Guard for a MotionPresetId value. */
const isMotionPresetId = (value) => typeof value === "string" && MOTION_PRESETS.some((preset) => preset.id === value);
/** Default side when the user-settings document has no override. Off by
* default: a fresh install shows no floating history strip until the user
* turns it on in General settings. */
const DEFAULT_HISTORY_POSITION = "off";
/** How many recent turns the strip shows when the user has no override (0 = all). */
const DEFAULT_HISTORY_LIMIT = 10;

//#endregion
//#region src/client/config.ts
const SHORTCUT_DEFAULTS = {
	newConversation: "",
	switchModel: "",
	cycleThinking: "",
	sendMessage: "Enter",
	newline: "Shift+Enter",
	usagePanel: "",
	defaultWorkspace: "",
	modelShortcuts: []
};
/** Valid corner-radius values (in UI order). */
const CORNER_RADIUS_LEVELS = [
	"inherit",
	"sm",
	"md",
	"lg",
	"xl"
];
/** Valid surface-shadow values (in UI order). */
const SURFACE_SHADOW_LEVELS = [
	"inherit",
	"none",
	"soft",
	"medium",
	"strong"
];
/** Valid focus-glow values. */
const FOCUS_GLOW_LEVELS = ["inherit", "on"];
/** Valid wallpaper-tone values (in UI order). */
const WALLPAPER_TONE_LEVELS = [
	"inherit",
	"soft",
	"dim",
	"bright"
];
const isOneOf = (value, options, fallback) => typeof value === "string" && options.includes(value) ? value : fallback;
const isCornerRadius = (value) => typeof value === "string" && CORNER_RADIUS_LEVELS.includes(value);
const isSurfaceShadow = (value) => typeof value === "string" && SURFACE_SHADOW_LEVELS.includes(value);
const isFocusGlow = (value) => typeof value === "string" && FOCUS_GLOW_LEVELS.includes(value);
const isWallpaperTone = (value) => typeof value === "string" && WALLPAPER_TONE_LEVELS.includes(value);
/** Corner radius px per level ('inherit' keeps the stock look and is handled by the caller). */
const CORNER_RADIUS_PX = {
	sm: 6,
	md: 10,
	lg: 14,
	xl: 18
};
/**
* Surface-shadow recipe per level ('inherit' keeps the stock look and is
* handled by the caller). Shared by the applier (full size) and the previews
* (scaled geometry, same ink).
*/
const SURFACE_SHADOW_RECIPE = {
	none: {
		y: 0,
		blur: 0,
		alpha: 0
	},
	soft: {
		y: 8,
		blur: 24,
		alpha: 10
	},
	medium: {
		y: 14,
		blur: 36,
		alpha: 16
	},
	strong: {
		y: 24,
		blur: 56,
		alpha: 26
	}
};
/**
* Box-shadow for one surface-shadow recipe. Previews pass a scale below 1 to
* shrink the geometry for their smaller canvas while keeping the real ink.
* @param recipe - the level's offset / blur / alpha.
* @param scale - geometry multiplier (1 = the real interface).
* @returns a CSS box-shadow value ('none' for the shadowless recipe).
*/
function surfaceShadowCss(recipe, scale = 1) {
	if (recipe.y === 0) return "none";
	const px = (value) => String(Math.round(value * scale * 100) / 100);
	return `0 ${px(recipe.y)}px ${px(recipe.blur)}px color-mix(in srgb, var(--dsw-static-neutral-bluish-950) ${recipe.alpha}%, transparent)`;
}
/**
* Tone-overlay layer per wallpaper-tone level ('inherit' is handled by the
* caller). Must be a valid `background-image` layer — a solid gradient, since
* a bare color would invalidate the whole background-image declaration.
*/
const WALLPAPER_TONE_CSS = {
	soft: "linear-gradient(color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 16%, transparent), color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 16%, transparent))",
	dim: "linear-gradient(color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 34%, transparent), color-mix(in srgb, var(--dsw-static-neutral-bluish-950) 34%, transparent))",
	bright: "linear-gradient(color-mix(in srgb, var(--dsw-static-neutral-bluish-00) 12%, transparent), color-mix(in srgb, var(--dsw-static-neutral-bluish-00) 12%, transparent))"
};
/** Blur radius + saturation per glass level (mica ≈ subtle static tint, frosted ≈ strong acrylic). */
const GLASS_LEVELS$1 = {
	off: {
		blur: 0,
		saturate: 1
	},
	light: {
		blur: 6,
		saturate: 1.15
	},
	frosted: {
		blur: 14,
		saturate: 1.25
	},
	mica: {
		blur: 22,
		saturate: 1.1
	}
};
const isGlassLevel$1 = (value) => typeof value === "string" && Object.hasOwn(GLASS_LEVELS$1, value);
/**
* Resolve the effective blur radius: an explicitly set `wallpaperBlur` always
* wins; otherwise the glass level's default blur applies. The saturation
* factor always comes from the level.
* @param raw - the user's raw config (explicitness is judged against it).
* @returns the effective { blur, saturate } pair.
*/
function resolveGlass(raw) {
	const level = isGlassLevel$1(raw?.glass) ? raw.glass : DEFAULTS.glass;
	const base = GLASS_LEVELS$1[level];
	const explicit = typeof raw?.wallpaperBlur === "number" ? clampNumber(raw.wallpaperBlur, 0, 60, base.blur) : base.blur;
	return {
		blur: explicit,
		saturate: base.saturate
	};
}
/**
* Whether the loader layers pin the blur radius: a `wallpaperBlur` set
* explicitly by the raw layer or by the preset outranks every glass level's
* default radius, including one chosen later in the settings section.
* @param raw - the profile-level plugin config.
* @param preset - the resolved preset partial (undefined when none matched).
* @returns true when an explicit radius must survive section overlays.
*/
const hasExplicitBlur = (raw, preset) => typeof raw?.wallpaperBlur === "number" || typeof preset?.wallpaperBlur === "number";
/**
* Shipped defaults: deliberately neutral — no wallpaper, stock blue accent,
* opaque surfaces. Out of the box the plugin changes nothing; users compose
* their own look with a preset and/or explicit fields in their profile row.
*/
const DEFAULTS = {
	...LIQUID_GLASS_DEFAULTS,
	preset: "",
	wallpaper: "",
	wallpaperBlur: 14,
	glass: "frosted",
	accent: "#4176e6",
	autoAccent: false,
	surfaceOpacity: 100,
	sidebarOpacity: 100,
	chatSurfaceOpacity: 100,
	inputOpacity: 100,
	codeBlockOpacity: 100,
	gradient: "",
	darkScrim: 0,
	fontFamily: "",
	codeFontFamily: "",
	fontScale: 1,
	scrollbarAccent: false,
	vignette: false,
	cornerRadius: "inherit",
	surfaceShadow: "inherit",
	focusGlow: "inherit",
	wallpaperTone: "inherit",
	darkAccent: "",
	customCss: "",
	customVars: {},
	shortcuts: { ...SHORTCUT_DEFAULTS }
};
/** Clamp a number into [lo, hi], falling back when absent/non-finite. */
const clampNumber = (value, lo, hi, fallback) => {
	const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
	return Math.min(hi, Math.max(lo, n));
};
/** Trim a string, returning the fallback when empty/non-string. */
const cleanString = (value, fallback) => typeof value === "string" && value.trim() !== "" ? value.trim() : fallback;
const toBoolean = (value, fallback) => typeof value === "boolean" ? value : fallback;
const toPercent = (value, fallback) => clampNumber(value, 0, 100, fallback);
const toVars = (value) => {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
	const out = {};
	for (const [key, raw] of Object.entries(value)) if (typeof raw === "string" || typeof raw === "number") out[key] = String(raw);
	return out;
};
/** Coerce a shortcuts config: unknown entries dropped, strings trimmed, missing → defaults. */
function normalizeShortcuts(value) {
	const raw = typeof value === "object" && value !== null ? value : {};
	const out = { ...SHORTCUT_DEFAULTS };
	for (const action of SHORTCUT_ACTIONS) out[action] = typeof raw[action] === "string" ? raw[action].trim() : out[action];
	out.defaultWorkspace = typeof raw.defaultWorkspace === "string" ? raw.defaultWorkspace.trim() : "";
	const modelShortcuts = Array.isArray(raw.modelShortcuts) ? raw.modelShortcuts : [];
	out.modelShortcuts = modelShortcuts.filter((entry) => typeof entry === "object" && entry !== null && typeof entry.combo === "string" && typeof entry.provider === "string" && typeof entry.model === "string").map((entry) => ({
		combo: entry.combo.trim(),
		provider: entry.provider.trim(),
		model: entry.model.trim()
	})).filter((entry) => entry.combo !== "" && entry.provider !== "" && entry.model !== "");
	return out;
}
/**
* Resolve the enabled feature set from the loader config. The `features`
* field is a whitelist: absent or empty means every feature mounts (backward
* compatible); present means only the listed features register. Unknown ids
* are dropped. Pure: no DOM access, fully unit-testable.
* @param raw - the profile-level plugin config.
* @returns the set of features to mount.
*/
function resolveFeatures(raw) {
	const list = raw?.features;
	if (!Array.isArray(list) || list.length === 0) return new Set([...FEATURES]);
	return new Set(list.filter((id) => FEATURES.includes(id)));
}
/**
* Merge DEFAULTS ← preset ← explicit config, then coerce/clamp every field.
* Pure: no DOM access, fully unit-testable.
* @param raw - profile-level plugin config (may be partial / malformed).
* @param preset - resolved preset partial (undefined when no preset matched).
* @returns a normalized config ready for the applier.
*/
function normalizeConfig(raw, preset) {
	const merged = {
		...DEFAULTS,
		...preset,
		...raw
	};
	const surfaceOpacity = toPercent(merged.surfaceOpacity, DEFAULTS.surfaceOpacity);
	const darkSurfaceOpacity = merged.darkSurfaceOpacity === void 0 ? surfaceOpacity : toPercent(merged.darkSurfaceOpacity, surfaceOpacity);
	const glass = isGlassLevel$1(merged.glass) ? merged.glass : DEFAULTS.glass;
	const { blur } = resolveGlass(typeof raw?.wallpaperBlur === "number" ? raw : typeof preset?.wallpaperBlur === "number" ? preset : { glass });
	return {
		preset: cleanString(merged.preset, DEFAULTS.preset),
		wallpaper: cleanString(merged.wallpaper, DEFAULTS.wallpaper),
		wallpaperBlur: blur,
		glass,
		accent: cleanString(merged.accent, DEFAULTS.accent),
		autoAccent: toBoolean(merged.autoAccent, DEFAULTS.autoAccent),
		surfaceOpacity,
		sidebarOpacity: toPercent(merged.sidebarOpacity, DEFAULTS.sidebarOpacity),
		chatSurfaceOpacity: toPercent(merged.chatSurfaceOpacity, DEFAULTS.chatSurfaceOpacity),
		inputOpacity: toPercent(merged.inputOpacity, DEFAULTS.inputOpacity),
		codeBlockOpacity: toPercent(merged.codeBlockOpacity, DEFAULTS.codeBlockOpacity),
		darkSurfaceOpacity,
		gradient: typeof merged.gradient === "string" && merged.gradient.trim() !== "" ? merged.gradient.trim() : "",
		darkScrim: toPercent(merged.darkScrim, DEFAULTS.darkScrim),
		fontFamily: typeof merged.fontFamily === "string" ? merged.fontFamily.trim() : "",
		codeFontFamily: typeof merged.codeFontFamily === "string" ? merged.codeFontFamily.trim() : "",
		fontScale: Math.round(clampNumber(merged.fontScale, .9, 1.1, DEFAULTS.fontScale) * 20) / 20,
		scrollbarAccent: toBoolean(merged.scrollbarAccent, DEFAULTS.scrollbarAccent),
		vignette: toBoolean(merged.vignette, DEFAULTS.vignette),
		cornerRadius: isOneOf(merged.cornerRadius, CORNER_RADIUS_LEVELS, DEFAULTS.cornerRadius),
		surfaceShadow: isOneOf(merged.surfaceShadow, SURFACE_SHADOW_LEVELS, DEFAULTS.surfaceShadow),
		focusGlow: isOneOf(merged.focusGlow, FOCUS_GLOW_LEVELS, DEFAULTS.focusGlow),
		wallpaperTone: isOneOf(merged.wallpaperTone, WALLPAPER_TONE_LEVELS, DEFAULTS.wallpaperTone),
		darkAccent: cleanString(merged.darkAccent, DEFAULTS.darkAccent),
		customCss: typeof merged.customCss === "string" ? merged.customCss : "",
		customVars: toVars(merged.customVars),
		...normalizeLiquidGlass(merged),
		shortcuts: normalizeShortcuts(merged.shortcuts)
	};
}
/** All supported knob names (drives docs and future settings UI). */
const CONFIG_KEYS = [
	"preset",
	"wallpaper",
	"wallpaperBlur",
	"glass",
	"accent",
	"autoAccent",
	"surfaceOpacity",
	"sidebarOpacity",
	"chatSurfaceOpacity",
	"inputOpacity",
	"codeBlockOpacity",
	"darkSurfaceOpacity",
	"gradient",
	"darkScrim",
	"fontFamily",
	"codeFontFamily",
	"fontScale",
	"scrollbarAccent",
	"vignette",
	"cornerRadius",
	"surfaceShadow",
	"focusGlow",
	"wallpaperTone",
	"darkAccent",
	"customCss",
	"customVars",
	"shortcuts"
];

//#endregion
//#region src/client/liquid-glass/liquid-glass.ts
/** Style element id (fallback host for the material rules). */
const LG_STYLE_ID = "dsu-liquid-glass-style";
/** SVG host for the per-element refraction filters. */
const LG_SVG_ID = "dsu-liquid-glass-svg";
const SVG_NS = "http://www.w3.org/2000/svg";
/** Last applied (already normalized) material config; also drives live preview. */
let lgState = null;
/** Debounce for the preset-only material transition (see flashLiquidPresetTransition). */
let lgAnimTimer = null;
/** The stylesheet: the shared material + rim/sheen layers (all gated). */
function liquidGlassCss() {
	const gate = (surface, extra = "") => surface.sel.map((sel) => `html[${LG_FLAG}='1']${extra}[data-dsu-lg-${surface.key}='1'] ${sel}`).join(",");
	const isLayered = (surface) => "layer" in surface && surface.layer === true;
	const directSurfaces = LG_SURFACES.filter((surface) => !isLayered(surface));
	const layeredSurfaces = LG_SURFACES.filter(isLayered);
	const body = directSurfaces.map((surface) => gate(surface)).join(",");
	const pseudoSurfaces = LG_SURFACES.filter((surface) => surface.pseudo);
	const pseudoParts = pseudoSurfaces.flatMap((surface) => gate(surface).split(","));
	const pseudoAfter = pseudoParts.map((sel) => `${sel}::after`).join(",");
	const pseudoAfterRun = pseudoSurfaces.flatMap((surface) => gate(surface, `[data-dsu-lg-sheen='1']`).split(",")).map((sel) => `${sel}::after`).join(",");
	const backdrop = "blur(calc(var(--dsu-lg-blur) * var(--dsu-lg-blur-mul, 1))) saturate(var(--dsu-lg-sat)) brightness(var(--dsu-lg-bright)) var(--dsu-lg-lens, )";
	const radiusRules = LG_SURFACES.filter((surface) => surface.pseudo).map((surface) => {
		const factor = surface.key === "menu" ? ".67" : surface.key === "composer" ? "1.17" : "1";
		return `${gate(surface)}{--dsu-lg-r:calc(var(--dsu-lg-radius, 24px) * ${factor})}\n${gate(surface)}{border-radius:calc(var(--dsu-lg-radius, 24px) * ${factor})!important}`;
	}).join("\n");
	const anchorRule = pseudoParts.length === 0 ? "" : `@layer{${pseudoParts.join(",")}{position:relative}}`;
	const RIM_ARC = "var(--dsu-lg-r, 24px)";
	const rimArc = (notch) => {
		const steps = 13;
		return Array.from({ length: steps }, (_, i) => {
			const degree = (notch ? 45 : 135) + i * 90 / (steps - 1);
			const strength = Math.abs(Math.cos(degree * Math.PI / 180));
			return `color-mix(in srgb, black, var(--dsu-lg-rim-color) ${(strength * 100).toFixed(1)}%) ${(i * 90 / (steps - 1)).toFixed(1)}deg`;
		}).join(",");
	};
	const rimRule = () => {
		const parts = pseudoSurfaces.flatMap((surface) => gate(surface).split(",")).map((sel) => `${sel}::before`);
		if (parts.length === 0) return "";
		return `${parts.join(",")}{content:'';position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:3;background:conic-gradient(from 270deg at 100% 100%,${rimArc(false)}) 0 0/${RIM_ARC} ${RIM_ARC} no-repeat,conic-gradient(from 0deg at 0 100%,${rimArc(true)}) 100% 0/${RIM_ARC} ${RIM_ARC} no-repeat,conic-gradient(from 90deg at 0 0,${rimArc(false)}) 100% 100%/${RIM_ARC} ${RIM_ARC} no-repeat,conic-gradient(from 180deg at 100% 0,${rimArc(true)}) 0 100%/${RIM_ARC} ${RIM_ARC} no-repeat,color-mix(in srgb, var(--dsu-lg-rim-color) 70.7%, transparent);background-origin:border-box;opacity:calc(var(--dsu-lg-rim-a) * var(--dsu-lg-rim-boost, 1) * .8333);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;mix-blend-mode:plus-lighter}`;
	};
	const ringMask = "-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude";
	const shadow = "0 var(--dsu-lg-shadow-y, 0px) var(--dsu-lg-shadow-b, 0px) color-mix(in srgb, var(--dsu-lg-depth) calc(var(--dsu-lg-shadow-a, 0) * 100%), transparent)";
	const material = `background-color:color-mix(in srgb, var(--dsu-lg-surface) calc(var(--dsu-lg-fill) * var(--dsu-lg-fill-mul, 1) * 100%), transparent)!important;background-image:linear-gradient(180deg, color-mix(in srgb, var(--dsu-lg-surface) calc(var(--dsu-lg-fill) * var(--dsu-lg-fill-mul, 1) * 125%), transparent), color-mix(in srgb, var(--dsu-lg-surface) calc(var(--dsu-lg-fill) * var(--dsu-lg-fill-mul, 1) * 50%), transparent) 55%, color-mix(in srgb, var(--dsu-lg-surface) calc(var(--dsu-lg-fill) * var(--dsu-lg-fill-mul, 1) * 100%), transparent))!important;backdrop-filter:${backdrop};-webkit-backdrop-filter:${backdrop};box-shadow:var(--dsu-lg-shadow),inset 0 calc(var(--dsu-lg-rh) * -.5) var(--dsu-lg-rh) color-mix(in srgb, var(--dsu-lg-depth) calc(var(--dsu-lg-depth-a) * 100%), transparent)`;
	const layeredRules = layeredSurfaces.map((surface) => {
		const sels = gate(surface).split(",");
		return `${sels.join(",")}{position:relative;isolation:isolate;background:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important}\n${sels.map((sel) => `${sel}::before`).join(",")}{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;${material}}`;
	}).join("\n");
	return `@property --dsu-lg-fill{syntax:'<number>';inherits:true;initial-value:.1}
@property --dsu-lg-rim-a{syntax:'<number>';inherits:true;initial-value:.6}
@property --dsu-lg-sheen-a{syntax:'<number>';inherits:true;initial-value:.3}
html[${LG_FLAG}='1'] body{--dsu-lg-surface:var(--dsw-static-neutral-bluish-00);--dsu-lg-rim-color:var(--dsw-static-neutral-bluish-00);--dsu-lg-edge:var(--dsw-static-neutral-bluish-950);--dsu-lg-depth:var(--dsw-static-neutral-bluish-950);--dsu-lg-shadow:${shadow}}
html[${LG_FLAG}='1'] body[data-ds-dark-theme]{--dsu-lg-surface:var(--dsw-static-neutral-bluish-850);--dsu-lg-edge:var(--dsw-static-neutral-bluish-00);--dsu-lg-depth:var(--dsw-static-neutral-bluish-1000, black)}
${body}{${material}}
${layeredRules}
/* Surface tiers: small menus read denser and lighter; the composer sits
   between the menu and the dialog. The shadow is no longer scaled per tier. */
html[${LG_FLAG}='1'][data-dsu-lg-menu='1'] [role='menu']{--dsu-lg-fill-mul:1.6;--dsu-lg-blur-mul:.7}
html[${LG_FLAG}='1'][data-dsu-lg-composer='1'] [class*='_composerSeat'] [class*='_card']{--dsu-lg-fill-mul:1.25}
html[${LG_FLAG}='1'][data-dsu-lg-composer='1'] [class*='_composerSeat'] [class*='_card']:focus-within{--dsu-lg-rim-boost:1.4}
/* Preset clicks fade the material values for 200ms; slider drags never get the
   attribute, so live previewing stays immediate. */
html[${LG_FLAG}='1'][data-dsu-lg-anim='1'] body{transition:--dsu-lg-fill .18s ease,--dsu-lg-rim-a .18s ease}
/* Press/drag response (the library's layerBlock, linearised for CSS): scale
   +2% while pressed and 5% of the drag offset, both written by the pointer
   tracker. Anisotropic scaleX/scaleY would need two more variables and is
   left out. */
html[${LG_FLAG}='1'][data-dsu-lg-menu='1'] [role='menu'],
html[${LG_FLAG}='1'][data-dsu-lg-composer='1'] [class*='_composerSeat'] [class*='_card']{transition:transform .18s cubic-bezier(.2,.9,.2,1.2);transform:translate(calc(var(--dsu-lg-drag-x, 0px) * .05),calc(var(--dsu-lg-drag-y, 0px) * .05)) scale(calc(1 + var(--dsu-lg-press, 0) * .02))}
html[${LG_FLAG}='1'][data-dsu-lg-dialog='1'] body:not([data-ds-dark-theme]) [role='dialog']{text-shadow:0 1px 0 color-mix(in srgb, var(--dsu-lg-edge) 12%, transparent)}
${radiusRules}
${anchorRule}
${rimRule()}
${pseudoAfter}{content:'';position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:3;background:radial-gradient(90% 60% at 18% 6%, color-mix(in srgb, var(--dsu-lg-rim-color) calc(var(--dsu-lg-sheen-a) * 85%), transparent), transparent 68%),radial-gradient(80% 55% at 82% 94%, color-mix(in srgb, var(--dsu-lg-rim-color) calc(var(--dsu-lg-sheen-a) * 45%), transparent), transparent 66%);${ringMask};mix-blend-mode:plus-lighter;animation:dsuLgSheen var(--dsu-lg-sheen-dur) ease-in-out infinite alternate;animation-play-state:paused}
${pseudoAfterRun}{animation-play-state:running}
@keyframes dsuLgSheen{from{background-position:0% 0%,100% 100%}to{background-position:18% 6%,82% 94%}}
@media (prefers-reduced-motion: reduce){${pseudoAfter}{animation:none}}`;
}
const LG_CSS_START = "/* dsu-liquid-glass:start */";
const LG_CSS_END = "/* dsu-liquid-glass:end */";
const LG_HOST_STYLE = "style[data-plugin-css$=\"/custom.module.css\"]";
/** Append the material rules to the style tag the host already manages.
* A standalone <style> is periodically swept away by the host, so the rules
* must live with the plugin's own CSS module. They are all gated by
* `html[data-dsu-lg='1']`, so leaving them in place while the material is off
* is harmless. */
function ensureLiquidGlassStyle() {
	if (typeof document === "undefined") return;
	const block = `${LG_CSS_START}\n${liquidGlassCss()}\n${LG_CSS_END}`;
	let tag = document.querySelector(LG_HOST_STYLE);
	if (tag === null) {
		tag = document.getElementById(LG_STYLE_ID);
		if (tag === null) {
			tag = document.createElement("style");
			tag.id = LG_STYLE_ID;
			tag.dataset.plugin = "dsh-messy-ui";
			document.head.appendChild(tag);
		}
	}
	const current = tag.textContent ?? "";
	const start = current.indexOf(LG_CSS_START);
	if (start === -1 || current.indexOf(LG_CSS_END, start) === -1) tag.textContent = `${current}\n${block}`;
	else {
		const end = current.indexOf(LG_CSS_END, start) + LG_CSS_END.length;
		const next = current.slice(0, start) + block + current.slice(end);
		if (next !== current) tag.textContent = next;
	}
}
function hasLiquidGlassStyle() {
	if (typeof document === "undefined") return false;
	const tag = document.querySelector(LG_HOST_STYLE) ?? document.getElementById(LG_STYLE_ID);
	return tag !== null && (tag.textContent ?? "").includes(LG_CSS_START);
}
/** Write every material knob as a CSS custom property. */
function writeLiquidVars(root, lg) {
	const set = (name, value) => {
		root.style.setProperty(name, value);
	};
	set("--dsu-lg-fill", String(lg.liquidGlassFill / 100));
	set("--dsu-lg-blur", `${lg.liquidGlassBlur}px`);
	set("--dsu-lg-sat", String(lg.liquidGlassSaturate / 100));
	set("--dsu-lg-bright", String(lg.liquidGlassBrightness / 100));
	set("--dsu-lg-rh", `${lg.liquidGlassRefractionHeight}px`);
	set("--dsu-lg-rim-a", String(Math.min(1, lg.liquidGlassRim / 100)));
	set("--dsu-lg-sheen-a", String(Math.min(1, lg.liquidGlassSheen / 100)));
	set("--dsu-lg-sheen-dur", `${lg.liquidGlassSheenSpeed}s`);
	set("--dsu-lg-radius", `${lg.liquidGlassRadius}px`);
	set("--dsu-lg-depth-a", lg.liquidGlassDepth ? ".22" : "0");
	set("--dsu-lg-shadow-y", `${Math.round(lg.liquidGlassShadow / 15)}px`);
	set("--dsu-lg-shadow-b", `${Math.round(lg.liquidGlassShadow * .4)}px`);
	set("--dsu-lg-shadow-a", lg.liquidGlassShadow > 0 ? (lg.liquidGlassShadow * .0017).toFixed(3) : "0");
}
/** Apply the material to the document. */
function applyLiquidGlass(config) {
	if (typeof document === "undefined") return;
	const source = config !== null && typeof config === "object" && config.liquidGlassEnabled === void 0 && lgState !== null ? {
		...lgState,
		...config
	} : config;
	const lg = normalizeLiquidGlass(source);
	lgState = lg;
	const root = document.documentElement;
	if (!lg.liquidGlassEnabled) {
		disableLiquidGlass();
		return;
	}
	ensureLiquidGlassStyle();
	root.setAttribute(LG_FLAG, "1");
	if (lg.liquidGlassSheen > 0) root.setAttribute("data-dsu-lg-sheen", "1");
	else root.removeAttribute("data-dsu-lg-sheen");
	for (const surface of LG_SURFACES) if (lg[surface.field]) root.setAttribute(`data-dsu-lg-${surface.key}`, "1");
	else root.removeAttribute(`data-dsu-lg-${surface.key}`);
	writeLiquidVars(root, lg);
	startLgPointer();
	const factor = Math.min(100, Math.max(0, 100 - lg.liquidGlassBase)) / 100;
	const alphaOf = (percent) => `${Math.round(Math.min(100, Math.max(0, percent ?? 100)) * factor)}%`;
	root.style.setProperty("--dsu-surface-alpha", alphaOf(config?.surfaceOpacity));
	root.style.setProperty("--dsu-dark-alpha", alphaOf(config?.darkSurfaceOpacity ?? config?.surfaceOpacity));
	root.style.setProperty("--dsu-sidebar-alpha", alphaOf(config?.sidebarOpacity));
	root.style.setProperty("--dsu-chat-alpha", alphaOf(config?.chatSurfaceOpacity));
	root.style.setProperty("--dsu-input-alpha", alphaOf(config?.inputOpacity));
	if (lg.liquidGlassRefractionAmount > 0 && lg.liquidGlassRefractionHeight > 0) startLiquidLens();
	else stopLiquidLens();
}
/** Preview one field without persisting it (settings panel live drag). */
function previewLiquidGlass(field, value) {
	if (lgState === null) return;
	applyLiquidGlass({
		...lgState,
		[field]: value
	});
}
/** Remove the material and every trace of it. */
function disableLiquidGlass() {
	if (typeof document === "undefined") return;
	const root = document.documentElement;
	root.removeAttribute(LG_FLAG);
	root.removeAttribute("data-dsu-lg-sheen");
	root.removeAttribute("data-dsu-lg-anim");
	if (lgAnimTimer !== null && typeof window !== "undefined") window.clearTimeout(lgAnimTimer);
	lgAnimTimer = null;
	for (const surface of LG_SURFACES) root.removeAttribute(`data-dsu-lg-${surface.key}`);
	stopLgPointer();
	stopLiquidLens();
	lgState = null;
}
/** Fade the material values while one preset bundle lands. Slider drags go
* through previewLiquidGlass and never turn this on, so dragging stays
* immediate instead of queueing 180ms transitions. */
function flashLiquidPresetTransition() {
	if (typeof document === "undefined" || typeof window === "undefined") return;
	document.documentElement.setAttribute("data-dsu-lg-anim", "1");
	if (lgAnimTimer !== null) window.clearTimeout(lgAnimTimer);
	lgAnimTimer = window.setTimeout(() => {
		lgAnimTimer = null;
		document.documentElement.removeAttribute("data-dsu-lg-anim");
	}, 200);
}
/** Elements that currently own a refraction filter. */
const lgLensElements = new Set();
let lgLensTimer = null;
let lgLensSweepTimer = null;
let lgLensMutation = null;
let lgLensResize = null;
/** Per-element generated filter id + last rasterized-map signature. */
const lgLensIds = new WeakMap();
const lgLensSignatures = new WeakMap();
/** The SVG host that carries every generated filter. */
function liquidLensDefs() {
	let svg = document.getElementById(LG_SVG_ID);
	if (svg === null) {
		const created = document.createElementNS(SVG_NS, "svg");
		created.id = LG_SVG_ID;
		created.setAttribute("width", "0");
		created.setAttribute("height", "0");
		created.style.position = "absolute";
		created.style.pointerEvents = "none";
		created.appendChild(document.createElementNS(SVG_NS, "defs"));
		document.body.appendChild(created);
		svg = created;
	}
	return svg.firstElementChild ?? svg;
}
/**
* Rasterise the displacement maps for one rounded rectangle: R = x offset,
* G = y offset, 128 = neutral, alpha opaque (a map with a translucent alpha
* loses channel precision on its way through the filter, so one map carries
* one vector). Five details follow the library's shader and are what make
* the edge read as a folded lens rather than a smear: the profile is
* `circleMap(x) = 1 - sqrt(1 - x²)` (infinite slope at the border), the
* normal is the SDF gradient of the rounded rect with an inflated corner
* radius, `dome` folds the radial direction into that normal (the depth
* effect), the offsets point inward (the caller negates the displacement
* scale), so the band samples backdrop that lies inside the border box
* instead of the clamped pixels beyond it, and the dispersion scales with
* `(x·y)/(hx·hy)` — zero on the axes, whole in the corners — which is where
* the library's fringes live.
*
* `ratio` is dispersion ÷ refraction. Zero yields the plain map alone.
* Otherwise the plain map carries the green field and the red map the red
* one, both divided by 1 + ratio so the widest field still fits a channel;
* blue is 2·green − red and is derived from the two in the filter.
*/
function buildLensMaps(width, height, radius, band, dome, ratio) {
	const cw = Math.max(2, Math.round(width));
	const ch = Math.max(2, Math.round(height));
	const raster = () => {
		const canvas = document.createElement("canvas");
		canvas.width = cw;
		canvas.height = ch;
		return [canvas, canvas.getContext("2d")?.createImageData(cw, ch) ?? null];
	};
	const split = ratio > 0;
	const [plainCanvas, plainRaster] = raster();
	const redPair = split ? raster() : null;
	if (plainRaster === null || redPair !== null && redPair[1] === null) return {
		plain: "",
		red: ""
	};
	const plain = plainRaster.data;
	const red = redPair !== null && redPair[1] !== null ? redPair[1].data : plain;
	const r = Math.max(0, Math.min(radius, cw / 2, ch / 2));
	const halfW = cw / 2;
	const halfH = ch / 2;
	const bandPx = Math.max(1, Math.min(band, Math.min(cw, ch) / 2));
	const gr = Math.min(r * 1.5, Math.min(halfW, halfH));
	const span = 1 + ratio;
	const channel = (value) => Math.max(0, Math.min(255, Math.round(128 + value * 127)));
	for (let y = 0; y < ch; y++) {
		const cy = y + .5 - halfH;
		const py = Math.abs(cy) - (halfH - r);
		const qy = Math.abs(cy) - (halfH - gr);
		const sy = cy < 0 ? -1 : 1;
		for (let x = 0; x < cw; x++) {
			const i = (y * cw + x) * 4;
			plain[i] = 128;
			plain[i + 1] = 128;
			plain[i + 2] = 128;
			plain[i + 3] = 255;
			red[i] = 128;
			red[i + 1] = 128;
			red[i + 2] = 128;
			red[i + 3] = 255;
			const cx = x + .5 - halfW;
			const px = Math.abs(cx) - (halfW - r);
			const depth = -(Math.hypot(Math.max(px, 0), Math.max(py, 0)) + Math.min(Math.max(px, py), 0) - r);
			if (depth < 0 || depth >= bandPx) continue;
			const u = 1 - depth / bandPx;
			const t = 1 - Math.sqrt(1 - u * u);
			const qx = Math.abs(cx) - (halfW - gr);
			const sx = cx < 0 ? -1 : 1;
			let nx;
			let ny;
			if (qx >= 0 || qy >= 0) {
				const length = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) || 1;
				nx = sx * Math.max(qx, 0) / length;
				ny = sy * Math.max(qy, 0) / length;
			} else if (qx >= qy) {
				nx = sx;
				ny = 0;
			} else {
				nx = 0;
				ny = sy;
			}
			if (dome) {
				const radial = Math.hypot(cx, cy) || 1;
				nx += cx / radial;
				ny += cy / radial;
			}
			const finalLength = Math.hypot(nx, ny) || 1;
			nx /= finalLength;
			ny /= finalLength;
			plain[i] = channel(nx * t / span);
			plain[i + 1] = channel(ny * t / span);
			if (split) {
				const spread = t * Math.max(0, 1 + ratio * (cx * cy / (halfW * halfH))) / span;
				red[i] = channel(nx * spread);
				red[i + 1] = channel(ny * spread);
			}
		}
	}
	const encode = (canvas, image) => {
		canvas.getContext("2d")?.putImageData(image, 0, 0);
		return canvas.toDataURL("image/png");
	};
	return {
		plain: encode(plainCanvas, plainRaster),
		red: redPair !== null && redPair[1] !== null ? encode(redPair[0], redPair[1]) : ""
	};
}
/** (Re)build the refraction filter for one element. */
function applyLensTo(el, lg) {
	const rect = el.getBoundingClientRect();
	if (rect.width < 32 || rect.height < 32 || rect.width > 2400 || rect.height > 1800) return;
	const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16;
	const band = lg.liquidGlassRefractionHeight;
	const amount = lg.liquidGlassRefractionAmount;
	const dispersion = lg.liquidGlassDispersion;
	const dome = lg.liquidGlassDepth;
	const signature = `${Math.round(rect.width)}x${Math.round(rect.height)}r${Math.round(radius)}b${band}a${amount}d${dispersion}${dome ? "D" : ""}`;
	if (lgLensSignatures.get(el) === signature) return;
	lgLensSignatures.set(el, signature);
	const maps = buildLensMaps(rect.width, rect.height, radius, band, dome, amount > 0 ? dispersion / amount : 0);
	if (maps.plain === "") return;
	const w = Math.round(rect.width);
	const h = Math.round(rect.height);
	let id = lgLensIds.get(el);
	if (id === void 0) {
		id = `dsu-lg-f${Math.random().toString(36).slice(2, 9)}`;
		lgLensIds.set(el, id);
	}
	const defs = liquidLensDefs();
	let filter = document.getElementById(id);
	if (filter === null) {
		filter = document.createElementNS(SVG_NS, "filter");
		filter.id = id;
		filter.setAttribute("x", "0");
		filter.setAttribute("y", "0");
		filter.setAttribute("width", "100%");
		filter.setAttribute("height", "100%");
		filter.setAttribute("color-interpolation-filters", "sRGB");
		defs.appendChild(filter);
	}
	const scale = -(amount + dispersion) * 2;
	const image = (href, result) => `<feImage href="${href}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="${result}"/>`;
	const bend = (map, result) => `<feDisplacementMap in="SourceGraphic" in2="${map}" scale="${scale.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="${result}"/>`;
	filter.innerHTML = dispersion > 0 ? `${image(maps.plain, "mg")}${image(maps.red, "mr")}<feComposite in="mg" in2="mr" operator="arithmetic" k1="0" k2="2" k3="-1" k4="0" result="mb"/>${bend("mr", "dr")}${bend("mg", "dg")}${bend("mb", "db")}<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/><feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/><feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/><feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>` : `${image(maps.plain, "map")}<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale.toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/>`;
	el.style.setProperty("--dsu-lg-lens", `url(#${id})`);
}
/** Attach/refresh refraction filters for every enabled lens surface. */
function sweepLiquidLens(lg) {
	if (lg === null || typeof document === "undefined") return;
	if (!hasLiquidGlassStyle()) ensureLiquidGlassStyle();
	const seen = new Set();
	for (const surface of LG_SURFACES) {
		if (!surface.lens || !lg[surface.field]) continue;
		for (const selector of surface.sel) {
			let nodes;
			try {
				nodes = document.querySelectorAll(selector);
			} catch {
				continue;
			}
			for (const node of nodes) {
				if (!(node instanceof HTMLElement)) continue;
				if (lgLensElements.size >= 24 && !lgLensElements.has(node)) continue;
				seen.add(node);
				if (!lgLensElements.has(node)) {
					lgLensElements.add(node);
					lgLensResize?.observe(node);
				}
				applyLensTo(node, lg);
			}
		}
	}
	for (const el of [...lgLensElements]) {
		if (seen.has(el) && el.isConnected) continue;
		lgLensResize?.unobserve(el);
		lgLensElements.delete(el);
		const id = lgLensIds.get(el);
		if (id !== void 0) document.getElementById(id)?.remove();
		el.style.removeProperty("--dsu-lg-lens");
		lgLensSignatures.delete(el);
	}
}
/** Debounced sweep (DOM mutations fire constantly while streaming). */
function scheduleLiquidSweep() {
	if (typeof window === "undefined") return;
	if (lgLensSweepTimer !== null) window.clearTimeout(lgLensSweepTimer);
	lgLensSweepTimer = window.setTimeout(() => {
		lgLensSweepTimer = null;
		sweepLiquidLens(lgState);
	}, 220);
}
/**
* First-sight pass: attach the refraction filter to newly mounted surfaces
* synchronously, so the lens arrives in the same frame as the dialog's
* entrance instead of 220ms later (the "flat then refract" jump).
*/
function sweepNewLensNodes() {
	const lg = lgState;
	if (lg === null || typeof document === "undefined") return;
	for (const surface of LG_SURFACES) {
		if (!surface.lens || !lg[surface.field]) continue;
		for (const selector of surface.sel) {
			let nodes;
			try {
				nodes = document.querySelectorAll(selector);
			} catch {
				continue;
			}
			for (const node of nodes) {
				if (!(node instanceof HTMLElement)) continue;
				if (lgLensElements.has(node)) continue;
				if (lgLensElements.size >= 24) continue;
				lgLensElements.add(node);
				lgLensResize?.observe(node);
				applyLensTo(node, lg);
			}
		}
	}
}
/** Start watching the shell for glass surfaces. */
function startLiquidLens() {
	if (typeof document === "undefined" || lgState === null) return;
	if (lgLensResize === null && typeof ResizeObserver !== "undefined") lgLensResize = new ResizeObserver(scheduleLiquidSweep);
	if (lgLensMutation === null && typeof MutationObserver !== "undefined") {
		lgLensMutation = new MutationObserver(() => {
			if (lgState === null) return;
			sweepNewLensNodes();
			scheduleLiquidSweep();
		});
		lgLensMutation.observe(document.body, {
			childList: true,
			subtree: true
		});
	}
	if (lgLensTimer === null && typeof window !== "undefined") lgLensTimer = window.setInterval(() => sweepLiquidLens(lgState), 1500);
	sweepLiquidLens(lgState);
}
/** Stop watching and drop every generated filter. */
function stopLiquidLens() {
	if (lgLensTimer !== null && typeof window !== "undefined") window.clearInterval(lgLensTimer);
	if (lgLensSweepTimer !== null && typeof window !== "undefined") window.clearTimeout(lgLensSweepTimer);
	lgLensTimer = null;
	lgLensSweepTimer = null;
	lgLensMutation?.disconnect();
	lgLensMutation = null;
	lgLensResize?.disconnect();
	lgLensResize = null;
	for (const el of [...lgLensElements]) {
		const id = lgLensIds.get(el);
		if (id !== void 0) document.getElementById(id)?.remove();
		el.style.removeProperty("--dsu-lg-lens");
		lgLensSignatures.delete(el);
	}
	lgLensElements.clear();
	if (typeof document !== "undefined") document.getElementById(LG_SVG_ID)?.remove();
}
/** Surfaces that react to a press; the reference scales its interactive bodies. */
const LG_PRESS_SURFACES = LG_SURFACES.filter((surface) => surface.key === "menu" || surface.key === "composer");
const LG_PRESS_SELECTOR = LG_PRESS_SURFACES.flatMap((surface) => surface.sel).join(",");
let lgPointerEl = null;
let lgPointerX = 0;
let lgPointerY = 0;
let lgPointerBound = false;
/** Is this element covered by an enabled press surface? */
function isPressSurface(el) {
	const root = document.documentElement;
	return LG_PRESS_SURFACES.some((surface) => root.getAttribute(`data-dsu-lg-${surface.key}`) === "1" && surface.sel.some((sel) => el.matches(sel)));
}
/** Press ended: the CSS transition springs the surface back. */
function releaseLgPointer() {
	const el = lgPointerEl;
	lgPointerEl = null;
	if (el !== null) {
		el.style.setProperty("--dsu-lg-press", "0");
		el.style.setProperty("--dsu-lg-drag-x", "0px");
		el.style.setProperty("--dsu-lg-drag-y", "0px");
	}
	if (typeof window === "undefined") return;
	window.removeEventListener("pointermove", moveLgPointer);
	window.removeEventListener("pointerup", releaseLgPointer);
	window.removeEventListener("pointercancel", releaseLgPointer);
}
function moveLgPointer(event) {
	const el = lgPointerEl;
	if (el === null) return;
	el.style.setProperty("--dsu-lg-drag-x", `${Math.round(event.clientX - lgPointerX)}px`);
	el.style.setProperty("--dsu-lg-drag-y", `${Math.round(event.clientY - lgPointerY)}px`);
}
function pressLgPointer(event) {
	if (lgState === null || typeof window === "undefined" || !(event.target instanceof Element)) return;
	const el = event.target.closest(LG_PRESS_SELECTOR);
	if (!(el instanceof HTMLElement) || !isPressSurface(el)) return;
	releaseLgPointer();
	lgPointerEl = el;
	lgPointerX = event.clientX;
	lgPointerY = event.clientY;
	el.style.setProperty("--dsu-lg-press", "1");
	el.style.setProperty("--dsu-lg-drag-x", "0px");
	el.style.setProperty("--dsu-lg-drag-y", "0px");
	window.addEventListener("pointermove", moveLgPointer);
	window.addEventListener("pointerup", releaseLgPointer);
	window.addEventListener("pointercancel", releaseLgPointer);
}
/** Listen once, in the capture phase, so a stopped propagation cannot hide a press. */
function startLgPointer() {
	if (lgPointerBound || typeof document === "undefined") return;
	lgPointerBound = true;
	document.addEventListener("pointerdown", pressLgPointer, true);
}
function stopLgPointer() {
	if (!lgPointerBound) return;
	lgPointerBound = false;
	document.removeEventListener("pointerdown", pressLgPointer, true);
	releaseLgPointer();
}

//#endregion
//#region src/client/color.ts
/**
* Pure color math for the wallpaper auto-accent feature (Material-You style).
* DOM-free so it is unit-testable: feed it RGBA pixel data, get a hex color.
*
* Strategy: bucket pixels by hue, ignore washed-out samples (near-white,
* near-black, low saturation), score each bucket by saturation-weighted
* population, and average the winning bucket's RGB into a hex color.
*/
/** Number of hue buckets around the wheel. */
const HUE_BUCKETS = 24;
/** Ignore pixels this close to white, black, or neutral gray. */
const MIN_SATURATION = .18;
const MIN_LIGHTNESS = .14;
const MAX_LIGHTNESS = .86;
const rgbToHsl = (r, g, b) => {
	const rf = r / 255;
	const gf = g / 255;
	const bf = b / 255;
	const max = Math.max(rf, gf, bf);
	const min = Math.min(rf, gf, bf);
	const l = (max + min) / 2;
	if (max === min) return {
		h: 0,
		s: 0,
		l
	};
	const d = max - min;
	const s = l > .5 ? d / (2 - max - min) : d / (max + min);
	let h = 0;
	if (max === rf) h = ((gf - bf) / d + (gf < bf ? 6 : 0)) / 6;
	else if (max === gf) h = ((bf - rf) / d + 2) / 6;
	else h = ((rf - gf) / d + 4) / 6;
	return {
		h,
		s,
		l
	};
};
/** Format an RGB triple as '#rrggbb'. */
const rgbToHex = (r, g, b) => {
	const hex = (n) => Math.round(n).toString(16).padStart(2, "0");
	return `#${hex(r)}${hex(g)}${hex(b)}`;
};
/** Parse a '#rrggbb' (or '#rgb') hex color into an RGB triple. */
const hexToRgb = (hex) => {
	const match = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.trim());
	if (match === null) return null;
	const group = match[1] ?? "";
	const text = group.length === 3 ? group.split("").map((c) => c + c).join("") : group;
	const value = Number.parseInt(text, 16);
	return {
		r: value >> 16 & 255,
		g: value >> 8 & 255,
		b: value & 255
	};
};
/** Format an HSL triple as '#rrggbb'. */
const hslToHex = (h, s, l) => {
	const f = (n) => {
		const k = (n + h * 12) % 12;
		const a = s * Math.min(l, 1 - l);
		return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
	};
	return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
};
/**
* Derive a harmonious accent palette from one hex color (Material-You style):
* the base, two analogous neighbors, the complementary, two triadic partners,
* and one darkened tint — seven swatches the appearance page offers as
* one-click accent alternatives. Pure and DOM-free.
* @param hex - a '#rrggbb' accent color.
* @returns '#rrggbb' swatches (the base first); an invalid hex yields [].
*/ function harmonySwatches(hex) {
	const rgb = hexToRgb(hex);
	if (rgb === null) return [];
	const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);
	if (s === 0) return [rgbToHex(rgb.r, rgb.g, rgb.b)];
	const hue = h * 360;
	const wrap = (deg) => (deg % 360 + 360) % 360;
	const at = (deg, sat, light) => hslToHex(wrap(deg) / 360, sat, light);
	return [
		rgbToHex(rgb.r, rgb.g, rgb.b),
		at(hue + 30, s, l),
		at(hue - 30, s, l),
		at(hue + 180, s, l),
		at(hue + 120, s, l),
		at(hue - 120, s, l),
		at(hue, Math.min(1, s * 1.1), Math.max(.12, l * .62))
	];
}
/**
* Extract the dominant saturated color from RGBA pixel data (as produced by
* canvas getImageData). Returns null when no usable color is found.
* @param data - RGBA byte quadruples.
* @returns '#rrggbb' or null.
*/
function dominantColorFromRgba(data) {
	const buckets = new Array(HUE_BUCKETS);
	for (let i = 0; i + 3 < data.length; i += 4) {
		const a = data[i + 3];
		if (a === void 0 || a < 125) continue;
		const r = data[i] ?? 0;
		const g = data[i + 1] ?? 0;
		const b = data[i + 2] ?? 0;
		const { h, s, l } = rgbToHsl(r, g, b);
		if (s < MIN_SATURATION || l < MIN_LIGHTNESS || l > MAX_LIGHTNESS) continue;
		const index = Math.min(HUE_BUCKETS - 1, Math.floor(h * HUE_BUCKETS));
		const bucket = buckets[index] ??= {
			count: 0,
			satSum: 0,
			r: 0,
			g: 0,
			b: 0
		};
		bucket.count += 1;
		bucket.satSum += s;
		bucket.r += r;
		bucket.g += g;
		bucket.b += b;
	}
	let best;
	let bestScore = 0;
	for (const bucket of buckets) {
		if (bucket === void 0 || bucket.count === 0) continue;
		const score = bucket.count * (bucket.satSum / bucket.count);
		if (score > bestScore) {
			bestScore = score;
			best = bucket;
		}
	}
	if (best === void 0) return null;
	return rgbToHex(best.r / best.count, best.g / best.count, best.b / best.count);
}
/** A curated set of muted hues (degrees) for the "随机灵感" button — warm to
* cool, all low-key enough to read as 高级 rather than neon. */
const INSPIRATION_HUES = [
	0,
	10,
	20,
	32,
	46,
	62,
	82,
	104,
	124,
	148,
	172,
	196,
	220,
	244,
	264,
	286,
	306,
	328
];
const pick = (rng, options) => options[Math.min(options.length - 1, Math.floor(rng() * options.length))] ?? options[0] ?? void 0;
const between = (rng, lo, hi) => lo + rng() * (hi - lo);
/**
* Generate one harmonious "random inspiration" theme from the color palette
* algorithm: a muted accent sampled from a curated hue pool, a gradient built
* from the accent + its analogous neighbor + a neutral end, and a coherent
* glass/opacity/scrim recipe. Pure and DOM-free; the RNG is injectable so the
* output is deterministic in tests.
* @param rng - random source (default Math.random).
* @returns a partial theme config (wallpaper cleared; fonts untouched).
*/
function randomInspirationConfig(rng = Math.random) {
	const hue = pick(rng, INSPIRATION_HUES) + between(rng, -6, 6);
	const sat = between(rng, .3, .46);
	const light = between(rng, .52, .64);
	const dark = rng() < .35;
	const accent = hslToHex(hue / 360, sat, light);
	const accentRgb = hexToRgb(accent) ?? {
		r: 128,
		g: 128,
		b: 128
	};
	const mid = hslToHex((hue + 16) % 360 / 360, Math.min(.9, sat * .75), Math.min(.92, light * .8 + .28));
	const midRgb = hexToRgb(mid) ?? accentRgb;
	const end = hexToRgb(dark ? hslToHex(0, 0, .07) : hslToHex(0, 0, .97)) ?? accentRgb;
	const gradient = dark ? `linear-gradient(160deg, rgb(${accentRgb.r} ${accentRgb.g} ${accentRgb.b} / 0.38) 0%, rgb(${midRgb.r} ${midRgb.g} ${midRgb.b} / 0.34) 55%, rgb(${end.r} ${end.g} ${end.b} / 0.52) 100%)` : `linear-gradient(160deg, rgb(${accentRgb.r} ${accentRgb.g} ${accentRgb.b} / 0.42) 0%, rgb(${midRgb.r} ${midRgb.g} ${midRgb.b} / 0.26) 55%, rgb(${end.r} ${end.g} ${end.b} / 0.32) 100%)`;
	const surface = Math.round(between(rng, 30, 46));
	const glass = pick(rng, [
		"light",
		"frosted",
		"mica"
	]);
	const radius = pick(rng, ["md", "lg"]);
	const shadow = pick(rng, ["soft", "medium"]);
	return {
		wallpaper: "",
		glass,
		accent,
		autoAccent: false,
		surfaceOpacity: surface,
		sidebarOpacity: surface,
		chatSurfaceOpacity: Math.min(100, surface + 22),
		inputOpacity: Math.min(100, surface + 28),
		codeBlockOpacity: Math.min(100, surface + 12),
		darkSurfaceOpacity: surface,
		gradient,
		darkScrim: dark ? Math.round(between(rng, 26, 40)) : Math.round(between(rng, 10, 24)),
		fontFamily: "",
		codeFontFamily: "",
		fontScale: 1,
		scrollbarAccent: rng() < .7,
		vignette: dark,
		cornerRadius: radius,
		surfaceShadow: shadow,
		focusGlow: rng() < .6 ? "on" : "inherit",
		wallpaperTone: "inherit",
		darkAccent: dark ? accent : ""
	};
}

//#endregion
//#region src/client/apply.ts
const CUSTOM_STYLE_ID = "dsh-ui-custom-css";
/** Box-shadow string per surface-shadow level ('inherit' is handled by the caller). */
const SURFACE_SHADOW_CSS = Object.fromEntries(Object.entries(SURFACE_SHADOW_RECIPE).map(([level, recipe]) => [level, surfaceShadowCss(recipe)]));
/** Escapes a wallpaper string for embedding inside `url("…")`. */
const escapeUrl$1 = (text) => text.replaceAll("\"", "\\\"");
/**
* Load the wallpaper into an offscreen canvas and extract its dominant
* saturated color (Material-You style). Resolves null on any failure —
* CORS-tainted canvases, decode errors, missing 2D context.
* @param url - the wallpaper URL.
* @returns '#rrggbb' or null.
*/
async function extractWallpaperAccent(url) {
	try {
		const image = new Image();
		image.crossOrigin = "anonymous";
		await new Promise((resolve, reject) => {
			image.onload = () => resolve();
			image.onerror = () => reject(new Error("wallpaper decode failed"));
			image.src = url;
		});
		const size = 64;
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const context = canvas.getContext("2d", { willReadFrequently: true });
		if (context === null) return null;
		context.drawImage(image, 0, 0, size, size);
		const pixels = context.getImageData(0, 0, size, size).data;
		return dominantColorFromRgba(pixels);
	} catch {
		return null;
	}
}
/**
* True when the normalized config overrides nothing — the exact stock look.
* The applier drops the theme gate then, so an unconfigured profile is
* byte-for-byte identical to the stock UI (the "zero changes out of the box"
* contract). Every knob the user turns (including a gradient-only theme with
* no wallpaper) makes the config non-neutral and activates the theme.
* Derived from DEFAULTS so a default-value change can never silently flip the
* gate; darkSurfaceOpacity derives from surfaceOpacity, so 100 is the neutral.
*/
const isNeutralConfig = (config) => config.wallpaper === DEFAULTS.wallpaper && config.gradient === DEFAULTS.gradient && config.accent === DEFAULTS.accent && config.autoAccent === DEFAULTS.autoAccent && config.glass === DEFAULTS.glass && config.surfaceOpacity === DEFAULTS.surfaceOpacity && config.sidebarOpacity === DEFAULTS.sidebarOpacity && config.chatSurfaceOpacity === DEFAULTS.chatSurfaceOpacity && config.inputOpacity === DEFAULTS.inputOpacity && config.codeBlockOpacity === DEFAULTS.codeBlockOpacity && config.darkSurfaceOpacity === 100 && config.darkScrim === DEFAULTS.darkScrim && config.fontFamily === DEFAULTS.fontFamily && config.codeFontFamily === DEFAULTS.codeFontFamily && config.fontScale === DEFAULTS.fontScale && config.scrollbarAccent === DEFAULTS.scrollbarAccent && config.vignette === DEFAULTS.vignette && config.cornerRadius === DEFAULTS.cornerRadius && config.surfaceShadow === DEFAULTS.surfaceShadow && config.focusGlow === DEFAULTS.focusGlow && config.wallpaperTone === DEFAULTS.wallpaperTone && config.darkAccent === DEFAULTS.darkAccent && config.customCss === DEFAULTS.customCss && Object.keys(config.customVars).length === 0 && config.liquidGlassEnabled === DEFAULTS.liquidGlassEnabled;
/**
* Apply the normalized config to the document.
* @param config - normalized config from normalizeConfig().
*/
function applyConfig(config) {
	const root = document.documentElement;
	if (isNeutralConfig(config)) {
		root.removeAttribute("data-dsu-active");
		document.getElementById(CUSTOM_STYLE_ID)?.remove();
		disableLiquidGlass();
		return;
	}
	root.setAttribute("data-dsu-active", "1");
	const set = (name, value) => root.style.setProperty(name, value);
	const wallpaper = cleanString(config.wallpaper, "");
	if (wallpaper === "") root.style.removeProperty("--dsu-wallpaper");
	else set("--dsu-wallpaper", `url("${escapeUrl$1(wallpaper)}")`);
	set("--dsu-blur", `${clampNumber(config.wallpaperBlur, 0, 60, 14)}px`);
	set("--dsu-saturate", String(GLASS_LEVELS$1[config.glass]?.saturate ?? 1.25));
	set("--dsu-accent", cleanString(config.accent, "#4176e6"));
	set("--dsu-surface-alpha", `${clampNumber(config.surfaceOpacity, 0, 100, 50)}%`);
	set("--dsu-sidebar-alpha", `${clampNumber(config.sidebarOpacity, 0, 100, 50)}%`);
	set("--dsu-chat-alpha", `${clampNumber(config.chatSurfaceOpacity, 0, 100, 80)}%`);
	set("--dsu-input-alpha", `${clampNumber(config.inputOpacity, 0, 100, 82)}%`);
	set("--dsu-code-alpha", `${clampNumber(config.codeBlockOpacity, 0, 100, 45)}%`);
	set("--dsu-dark-alpha", `${clampNumber(config.darkSurfaceOpacity, 0, 100, config.surfaceOpacity)}%`);
	set("--dsu-scrim", `rgb(15 17 21 / ${clampNumber(config.darkScrim, 0, 100, 22) / 100})`);
	set("--dsu-gradient", config.gradient !== "" ? config.gradient : "none");
	const font = cleanString(config.fontFamily, "");
	if (font !== "") set("--dsu-font", font);
	else root.style.removeProperty("--dsu-font");
	const codeFont = cleanString(config.codeFontFamily, "");
	if (codeFont !== "") set("--dsu-code-font", codeFont);
	else root.style.removeProperty("--dsu-code-font");
	if (config.fontScale !== 1) set("--dsu-font-scale", `${clampNumber(config.fontScale, .9, 1.1, 1)}`);
	else root.style.removeProperty("--dsu-font-scale");
	set("--dsu-scrollbar", config.scrollbarAccent ? "1" : "0");
	set("--dsu-vignette", config.vignette ? "1" : "0");
	if (config.cornerRadius !== "inherit") set("--dsu-radius", `${CORNER_RADIUS_PX[config.cornerRadius] ?? 10}px`);
	else root.style.removeProperty("--dsu-radius");
	if (config.surfaceShadow !== "inherit") set("--dsu-shadow", SURFACE_SHADOW_CSS[config.surfaceShadow] ?? "none");
	else root.style.removeProperty("--dsu-shadow");
	set("--dsu-focus-glow", config.focusGlow === "on" ? "1" : "0");
	if (config.wallpaperTone !== "inherit") set("--dsu-tone", WALLPAPER_TONE_CSS[config.wallpaperTone] ?? "none");
	else root.style.removeProperty("--dsu-tone");
	const darkAccent = cleanString(config.darkAccent, "");
	if (darkAccent !== "") set("--dsu-dark-accent", darkAccent);
	else root.style.removeProperty("--dsu-dark-accent");
	if (config.autoAccent && wallpaper !== "") extractWallpaperAccent(wallpaper).then((color) => {
		if (color !== null) root.style.setProperty("--dsu-accent", color);
	});
	for (const [key, value] of Object.entries(config.customVars)) if (value === "") root.style.removeProperty(key);
	else root.style.setProperty(key, value);
	applyLiquidGlass(config);
	let style = document.getElementById(CUSTOM_STYLE_ID);
	if (config.customCss !== "") {
		if (style === null) {
			style = document.createElement("style");
			style.id = CUSTOM_STYLE_ID;
			style.dataset.plugin = "dsh-messy-ui";
			document.head.appendChild(style);
		}
		style.textContent = config.customCss;
	} else style?.remove();
}

//#endregion
//#region src/client/composer.ts
/** Marker placed on remapped events so the listener ignores its own echoes. */
const REMAPPED = "__dsuRemapped";
function insertNewline(target) {
	const start = target.selectionStart ?? target.value.length;
	const end = target.selectionEnd ?? start;
	target.setRangeText("\n", start, end, "end");
	target.dispatchEvent(new InputEvent("input", {
		bubbles: true,
		inputType: "insertLineBreak",
		data: "\n"
	}));
}
function dispatchNativeSend(target) {
	const event = new KeyboardEvent("keydown", {
		key: "Enter",
		code: "Enter",
		keyCode: 13,
		which: 13,
		bubbles: true,
		cancelable: true
	});
	event[REMAPPED] = true;
	target.dispatchEvent(event);
}
/**
* Install the composer remapper for one shortcuts config. Re-installable:
* returns the disposer.
* @param shortcuts - normalized shortcut config.
* @returns the disposer removing the listener.
*/
function installComposerInput(shortcuts) {
	const sendCombo = parseKeyCombo(shortcuts.sendMessage);
	const newlineCombo = parseKeyCombo(shortcuts.newline);
	if (sendCombo === null && newlineCombo === null) return () => {};
	const handler = (event) => {
		if (event[REMAPPED] === true) return;
		const target = event.target;
		if (!(target instanceof HTMLTextAreaElement)) return;
		if (event.isComposing || event.keyCode === 229) return;
		const decision = composerRemapDecision(sendCombo, newlineCombo, event);
		if (decision === null) return;
		event.preventDefault();
		event.stopPropagation();
		if (decision === "send") dispatchNativeSend(target);
		else if (decision === "newline") insertNewline(target);
	};
	window.addEventListener("keydown", handler, true);
	return () => window.removeEventListener("keydown", handler, true);
}

//#endregion
//#region src/client/presets.ts
/** 黛青 — ink-teal jade, quiet and deep. */
const INK_TEAL = {
	id: "ink-teal",
	nameKey: "preset.ink-teal.name",
	descriptionKey: "preset.ink-teal.desc",
	config: {
		wallpaper: "",
		glass: "light",
		accent: "#1e8f7e",
		autoAccent: false,
		surfaceOpacity: 40,
		sidebarOpacity: 40,
		chatSurfaceOpacity: 64,
		inputOpacity: 70,
		codeBlockOpacity: 50,
		darkSurfaceOpacity: 40,
		gradient: "linear-gradient(160deg, rgb(30 143 126 / 0.42) 0%, rgb(103 197 178 / 0.26) 55%, rgb(243 250 247 / 0.34) 100%)",
		darkScrim: 18,
		fontFamily: "",
		scrollbarAccent: true,
		vignette: false,
		cornerRadius: "lg",
		surfaceShadow: "soft",
		focusGlow: "on",
		wallpaperTone: "inherit",
		darkAccent: ""
	}
};
/** 黛蓝 — deep ink blue, restrained. */
const INK_BLUE = {
	id: "ink-blue",
	nameKey: "preset.ink-blue.name",
	descriptionKey: "preset.ink-blue.desc",
	config: {
		wallpaper: "",
		glass: "light",
		accent: "#3f63d8",
		autoAccent: false,
		surfaceOpacity: 38,
		sidebarOpacity: 38,
		chatSurfaceOpacity: 62,
		inputOpacity: 68,
		codeBlockOpacity: 48,
		darkSurfaceOpacity: 38,
		gradient: "linear-gradient(160deg, rgb(63 99 216 / 0.40) 0%, rgb(129 158 233 / 0.24) 55%, rgb(246 248 253 / 0.34) 100%)",
		darkScrim: 18,
		fontFamily: "",
		scrollbarAccent: true,
		vignette: false,
		cornerRadius: "md",
		surfaceShadow: "soft",
		focusGlow: "on",
		wallpaperTone: "inherit",
		darkAccent: ""
	}
};
/** 藕荷 — dusty lotus rose, warm and gentle. */
const DUSTY_ROSE = {
	id: "dusty-rose",
	nameKey: "preset.dusty-rose.name",
	descriptionKey: "preset.dusty-rose.desc",
	config: {
		wallpaper: "",
		glass: "light",
		accent: "#c2788f",
		autoAccent: false,
		surfaceOpacity: 42,
		sidebarOpacity: 42,
		chatSurfaceOpacity: 66,
		inputOpacity: 70,
		codeBlockOpacity: 52,
		darkSurfaceOpacity: 42,
		gradient: "linear-gradient(160deg, rgb(194 120 143 / 0.36) 0%, rgb(224 168 186 / 0.22) 55%, rgb(252 246 248 / 0.32) 100%)",
		darkScrim: 16,
		fontFamily: "",
		scrollbarAccent: true,
		vignette: false,
		cornerRadius: "md",
		surfaceShadow: "soft",
		focusGlow: "inherit",
		wallpaperTone: "inherit",
		darkAccent: ""
	}
};
/** 杏金 — apricot gold, understated warmth. */
const APRICOT_GOLD = {
	id: "apricot-gold",
	nameKey: "preset.apricot-gold.name",
	descriptionKey: "preset.apricot-gold.desc",
	config: {
		wallpaper: "",
		glass: "light",
		accent: "#c0863c",
		autoAccent: false,
		surfaceOpacity: 42,
		sidebarOpacity: 42,
		chatSurfaceOpacity: 66,
		inputOpacity: 72,
		codeBlockOpacity: 52,
		darkSurfaceOpacity: 42,
		gradient: "linear-gradient(160deg, rgb(192 134 60 / 0.36) 0%, rgb(224 184 122 / 0.22) 55%, rgb(250 246 238 / 0.32) 100%)",
		darkScrim: 16,
		fontFamily: "",
		scrollbarAccent: true,
		vignette: false,
		cornerRadius: "md",
		surfaceShadow: "soft",
		focusGlow: "inherit",
		wallpaperTone: "inherit",
		darkAccent: ""
	}
};
/** 雾灰 — cool slate mist, calm and quiet. */
const MIST_GRAY = {
	id: "mist-gray",
	nameKey: "preset.mist-gray.name",
	descriptionKey: "preset.mist-gray.desc",
	config: {
		wallpaper: "",
		glass: "frosted",
		accent: "#64728e",
		autoAccent: false,
		surfaceOpacity: 30,
		sidebarOpacity: 30,
		chatSurfaceOpacity: 52,
		inputOpacity: 60,
		codeBlockOpacity: 40,
		darkSurfaceOpacity: 30,
		gradient: "linear-gradient(160deg, rgb(100 114 142 / 0.34) 0%, rgb(44 52 72 / 0.38) 55%, rgb(16 19 27 / 0.48) 100%)",
		darkScrim: 26,
		fontFamily: "",
		scrollbarAccent: false,
		vignette: true,
		cornerRadius: "md",
		surfaceShadow: "medium",
		focusGlow: "inherit",
		wallpaperTone: "inherit",
		darkAccent: ""
	}
};
/** 墨紫 — ink violet, quiet mystery for dark mode. */
const INK_VIOLET = {
	id: "ink-violet",
	nameKey: "preset.ink-violet.name",
	descriptionKey: "preset.ink-violet.desc",
	config: {
		wallpaper: "",
		glass: "frosted",
		accent: "#8268c4",
		autoAccent: false,
		surfaceOpacity: 28,
		sidebarOpacity: 28,
		chatSurfaceOpacity: 50,
		inputOpacity: 60,
		codeBlockOpacity: 40,
		darkSurfaceOpacity: 28,
		gradient: "linear-gradient(160deg, rgb(130 104 196 / 0.36) 0%, rgb(76 62 122 / 0.42) 55%, rgb(22 18 38 / 0.52) 100%)",
		darkScrim: 30,
		fontFamily: "",
		scrollbarAccent: true,
		vignette: true,
		cornerRadius: "lg",
		surfaceShadow: "medium",
		focusGlow: "on",
		wallpaperTone: "inherit",
		darkAccent: "#8268c4"
	}
};
/** All shipped presets, in display order. */
const PRESETS = [
	INK_TEAL,
	INK_BLUE,
	DUSTY_ROSE,
	APRICOT_GOLD,
	MIST_GRAY,
	INK_VIOLET
];
/** Id → preset lookup. */
const PRESET_MAP = new Map(PRESETS.map((preset) => [preset.id, preset]));
/**
* Resolve a preset id to its partial config.
* @param id - preset id ('' or unknown ids resolve to undefined).
* @returns the preset's partial config, or undefined.
*/
function resolvePreset(id) {
	if (id === void 0 || id === "") return void 0;
	return PRESET_MAP.get(id)?.config;
}

//#endregion
//#region src/client/locales.ts
/** Locale dictionaries for the shortcuts settings section. */
/** Dictionary namespace owned by ui-custom's settings section. */
const NS = "ui-custom.shortcuts";
/** Simplified Chinese copy. */
const zh$7 = {
	nav: "快捷键",
	title: "快捷键",
	intro: "自定义键盘快捷键：新建对话、切换模型、切换思考强度、呼出应用用量面板，以及聊天输入框的发送与换行手势。组合键语法：Mod 代表 Ctrl 或 Meta（Mac 的 Command），例如 Mod+Alt+N。发送默认 Enter、换行默认 Shift+Enter——习惯 Enter 换行的可以把发送改为 Mod+Enter、换行改为 Enter。",
	newConversation: "新建对话",
	switchModel: "切换模型",
	cycleThinking: "切换思考强度",
	sendMessage: "发送消息",
	newline: "换行",
	usagePanel: "呼出用量",
	defaultWorkspaceTitle: "默认工作区",
	defaultWorkspaceDesc: "「新建对话」快捷键在此工作区创建会话；不指定则沿用当前会话的工作区。",
	defaultWorkspaceNone: "不指定",
	modelShortcutTitle: "模型快捷键",
	modelShortcutDesc: "为特定模型绑定快捷键，按下即切换过去（每个快捷键对应一个模型）。",
	modelShortcutEmpty: "尚未添加模型快捷键。点击「添加模型快捷键」后，录制组合键并选择目标模型。",
	modelShortcutAdd: "添加模型快捷键",
	modelShortcutRemove: "删除该绑定",
	modelShortcutPickTarget: "选择目标模型",
	modelCatalogEmpty: "当前会话没有可用的模型目录，无法选择目标模型。",
	modelCatalogUnavailable: "模型目录加载失败。",
	comboHint: "点击后按下组合键…",
	record: "录制快捷键",
	reset: "恢复默认",
	save: "保存",
	saving: "保存中…",
	dirty: "有未保存的修改",
	saveFailed: "保存失败：设置未写入，已还原本次修改。",
	recording: "正在录制快捷键…",
	loading: "加载中…",
	unavailable: "快捷键设置当前不可用",
	unavailableHint: "连接处于内存模式或该命名空间未对浏览器暴露。"
};
/** English copy. */
const en$7 = {
	nav: "Shortcuts",
	title: "Keyboard Shortcuts",
	intro: "Custom keyboard shortcuts: new conversation, next model, thinking-effort cycling, the app-usage panel, plus the composer send/newline gestures. Combo syntax: Mod means Ctrl or Meta (Cmd on macOS), e.g. Mod+Alt+N. Send defaults to Enter and newline to Shift+Enter — if you prefer Enter to insert a newline, set send to Mod+Enter and newline to Enter.",
	newConversation: "New conversation",
	switchModel: "Switch model",
	cycleThinking: "Cycle thinking effort",
	sendMessage: "Send message",
	newline: "Newline",
	usagePanel: "Open usage",
	defaultWorkspaceTitle: "Default workspace",
	defaultWorkspaceDesc: "The \"new conversation\" shortcut opens a session in this workspace; unset inherits the current session's workspace.",
	defaultWorkspaceNone: "Unset",
	modelShortcutTitle: "Model shortcuts",
	modelShortcutDesc: "Bind a key combo to a specific model; pressing it switches to that model directly.",
	modelShortcutEmpty: "No model shortcuts yet. Click \"Add model shortcut\", record a combo, and pick the target model.",
	modelShortcutAdd: "Add model shortcut",
	modelShortcutRemove: "Remove this binding",
	modelShortcutPickTarget: "Pick a target model",
	modelCatalogEmpty: "The current session has no model catalog to pick from.",
	modelCatalogUnavailable: "The model catalog failed to load.",
	comboHint: "Click, then press the combination…",
	record: "Record shortcut",
	reset: "Reset",
	save: "Save",
	saving: "Saving…",
	dirty: "Unsaved changes",
	saveFailed: "Save failed: the settings were not written; this change was reverted.",
	recording: "Recording shortcut…",
	loading: "Loading…",
	unavailable: "Shortcut settings are unavailable",
	unavailableHint: "The connection is in memory mode, or the namespace is not exposed to the browser."
};

//#endregion
//#region src/client/usage/usage-locales.ts
/** Locale dictionaries for the app-usage surface (settings section + overlay). */
/** Dictionary namespace owned by the usage surface. */
const USAGE_NS = "ui-custom.usage";
/** Simplified Chinese copy. */
const zh$6 = {
	nav: "用量",
	title: "用量",
	intro: "按时间窗口查看所用模型的 Token 用量、缓存命中与使用时长，也可切换查看具体某个模型的用量。数据来自各会话的用量投影（token-meter / session-stats）。",
	close: "关闭",
	empty: "该时间范围内暂无用量数据。",
	loading: "正在读取会话用量…",
	error: "用量数据读取失败，请稍后重试。",
	"model.all": "全部模型",
	"range.year": "近一年",
	"range.month": "近一月",
	"range.week": "近一周",
	"range.days3": "近三天",
	rangeAria: "用量时间范围",
	"kpi.total": "总 Token",
	"kpi.input": "输入 Token",
	"kpi.output": "输出 Token",
	"kpi.cache": "缓存命中",
	"kpi.cacheRate": "缓存命中率",
	"kpi.time": "使用时长",
	"kpi.sessions": "会话数",
	"kpi.steps": "执行步数",
	"kpi.write": "写入",
	"kpi.tool": "工具",
	breakdown: "用量趋势",
	topSessions: "会话用量排行",
	topEmpty: "暂无会话用量。"
};
/** English copy. */
const en$6 = {
	nav: "Usage",
	title: "Usage",
	intro: "Token usage, cache hits, and model time across your sessions, filtered by time window or by a specific model. Data comes from each session's usage projections (token-meter / session-stats).",
	close: "Close",
	empty: "No usage data in this range yet.",
	loading: "Reading session usage…",
	error: "Usage data failed to load. Please try again.",
	"model.all": "All models",
	"range.year": "Last year",
	"range.month": "Last month",
	"range.week": "Last week",
	"range.days3": "Last 3 days",
	rangeAria: "Usage time range",
	"kpi.total": "Total tokens",
	"kpi.input": "Input tokens",
	"kpi.output": "Output tokens",
	"kpi.cache": "Cache hits",
	"kpi.cacheRate": "Cache hit rate",
	"kpi.time": "Model time",
	"kpi.sessions": "Sessions",
	"kpi.steps": "Steps",
	"kpi.write": "write",
	"kpi.tool": "tool",
	breakdown: "Usage trend",
	topSessions: "Top sessions",
	topEmpty: "No session usage yet."
};

//#endregion
//#region src/client/appearance/appearance-locales.ts
/** Locale dictionaries for the appearance settings section (主题定制 + 外观偏好). */
/** Dictionary namespace owned by the appearance surface. */
const APPEARANCE_NS = "ui-custom.appearance";
/** Simplified Chinese copy. */
const zh$5 = {
	nav: "外观",
	title: "外观",
	intro: "主题偏好与美术定制：渐变底色、壁纸、强调色、表面不透明度与暗色遮罩，以及液态玻璃材质。改动即时预览，保存后持久化。",
	save: "保存",
	saving: "保存中…",
	reset: "恢复默认",
	dirty: "有未保存的修改",
	unavailable: "外观设置当前不可用",
	unavailableHint: "连接处于内存模式或该命名空间未对浏览器暴露。",
	wallpaper: "壁纸",
	wallpaperHint: "URL 或 Web 可访问路径；留空 = 关闭壁纸。",
	"glass.off": "不透明",
	"glass.light": "轻玻璃",
	"glass.frosted": "毛玻璃",
	"glass.mica": "Mica",
	accent: "强调色",
	autoAccent: "从壁纸自动取色",
	surfaceOpacity: "主表面不透明度",
	sidebarOpacity: "侧栏不透明度",
	chatSurfaceOpacity: "聊天列不透明度",
	inputOpacity: "输入框不透明度",
	codeBlockOpacity: "代码块不透明度",
	darkSurfaceOpacity: "暗色表面不透明度",
	gradient: "色调渐变",
	gradientHint: "CSS 渐变，作为主题底色；叠加在壁纸上（如有）。留空 = 无。",
	darkScrim: "暗色遮罩",
	fontFamily: "字体",
	codeFontFamily: "代码字体",
	fontScale: "字号缩放",
	fontScaleHint: "整体界面 0.9–1.1 倍缩放。",
	scrollbarAccent: "主题色滚动条",
	vignette: "内嵌晕影",
	preview: "预览",
	previewing: "预览中——满意后点「保存」，不满意点「取消预览」",
	cancelPreview: "取消预览",
	refineTitle: "质感",
	wallpaperTone: "壁纸调性",
	"tone.inherit": "原样",
	"tone.soft": "柔化",
	"tone.dim": "压暗",
	"tone.bright": "提亮",
	darkAccent: "暗色强调色",
	darkAccentHint: "留空 = 暗色模式跟随主强调色；设置后仅暗色模式使用该颜色。",
	darkAccentPlaceholder: "留空 = 跟随主强调色",
	focusGlow: "焦点光晕",
	accentPalette: "和谐色板",
	accentPaletteHint: "从当前强调色派生的一组邻近/互补/三角色，点击即可选用。",
	presetTitle: "一键预设",
	presetHint: "点击预设即刻应用到整个界面，并载入下方设置项（壁纸清空，由渐变作为底色）；满意点「保存」持久化，不满意点「取消预览」还原。",
	myPresetName: "给这个外观起个名字，存为我的预设",
	saveMyPreset: "另存为我的预设",
	removeMyPreset: "删除该预设",
	activePreset: "当前",
	previewBadge: "预览",
	writeFailed: "保存失败：设置未写入，已还原本次修改。",
	loading: "加载中…",
	"preset.ink-teal.name": "黛青",
	"preset.ink-teal.desc": "青玉色渐变，静谧沉稳。",
	"preset.ink-blue.name": "黛蓝",
	"preset.ink-blue.desc": "黛蓝渐变，深邃克制的蓝。",
	"preset.dusty-rose.name": "藕荷",
	"preset.dusty-rose.desc": "藕荷色渐变，温润柔和的粉。",
	"preset.apricot-gold.name": "杏金",
	"preset.apricot-gold.desc": "杏金色渐变，温雅低调的金。",
	"preset.mist-gray.name": "雾灰",
	"preset.mist-gray.desc": "雾灰色渐变，清冷安静的灰蓝。",
	"preset.ink-violet.name": "墨紫",
	"preset.ink-violet.desc": "墨紫色渐变，沉静神秘。",
	"font.default.name": "默认",
	"font.default.desc": "跟随系统与主题默认字体，不做替换。",
	"font.harmony.name": "鸿蒙",
	"font.harmony.desc": "HarmonyOS Sans 界面 + 鸿蒙等宽代码，清爽克制。",
	"font.misans.name": "米思",
	"font.misans.desc": "MiSans 界面 + JetBrains Mono 代码，现代利落。",
	"font.lxgw.name": "文楷",
	"font.lxgw.desc": "霞鹜文楷界面（楷体装饰风）+ 文楷等宽代码，温润书卷气。",
	"font.source-han.name": "思源",
	"font.source-han.desc": "思源黑体（Noto Sans SC）界面 + Fira Code 代码，稳重清晰。",
	previewTitle: "实时预览",
	previewHint: "迷你界面随下方参数实时变化；点「随机灵感」可生成一套和谐配色。",
	randomInspiration: "随机灵感",
	groupBackground: "背景",
	groupColor: "色彩",
	groupSurface: "表面",
	groupTypography: "排版",
	groupReset: "恢复本组默认",
	fontPreset: "字体搭配",
	fontPresetHint: "一键套用「界面字体 + 代码字体」组合；字体栈内已含中文字体建议，未安装的字体自动回退。",
	fontCustom: "自定义",
	previewingBar: "按 F2 退出预览",
	lgTitle: "液态玻璃",
	lgIntro: "把界面换成液态玻璃材质：边缘折射、色散、镜面高光与流动光泽，可逐项调节。背景保持原版深色。",
	lgToggleTitle: "启用液态玻璃",
	lgToggleDesc: "开启后接管所选界面的材质；关闭即恢复原样。",
	lgPresetTitle: "材质预设",
	lgPresetDesc: "一键套用一组参数，之后仍可逐项微调。",
	lgPresetClear: "清透",
	lgPresetClearDesc: "薄而通透，折射明显。",
	lgPresetFrosted: "磨砂",
	lgPresetFrostedDesc: "均衡的日常质感。",
	lgPresetThick: "厚重",
	lgPresetThickDesc: "厚玻璃，强折射与色散。",
	lgSurfacesTitle: "应用界面",
	lgSurfacesDesc: "选择哪些界面使用液态玻璃材质。",
	lgSurface_dialog: "弹窗",
	lgSurface_menu: "菜单",
	lgSurface_composer: "输入框",
	lgSurface_sidebar: "侧边栏",
	lgSurface_header: "顶栏",
	lgSurface_code: "代码块",
	lgResetTitle: "恢复默认",
	lgResetDesc: "把液态玻璃的全部参数还原为默认值。",
	lgReset: "恢复默认",
	lgNote: "折射与色散只作用于弹窗、菜单、输入框、侧边栏、顶栏；其余界面只做分层玻璃。容器圆角保持圆润，底图始终为原版深色。",
	lgBaseTitle: "通透度",
	lgBaseDesc: "0 = 保持原版深色底色；数值越大，界面底层越通透，玻璃后的内容越明显。",
	lgFillTitle: "玻璃厚度",
	lgFillDesc: "玻璃本体的填充浓度。",
	lgBlurTitle: "模糊",
	lgBlurDesc: "背景虚化半径。",
	lgSatTitle: "饱和度",
	lgSatDesc: "背景颜色被玻璃提纯的程度。",
	lgBrightTitle: "亮度",
	lgBrightDesc: "玻璃整体的明暗。",
	lgRhTitle: "折射高度",
	lgRhDesc: "边缘折射带的宽度，对应参考库的 refractionHeight。",
	lgRaTitle: "折射强度",
	lgRaDesc: "边缘把背景推开多远，对应参考库的 refractionAmount。",
	lgDispTitle: "色散",
	lgDispDesc: "红蓝通道分离强度，对应参考库的 chromaticAberration。",
	lgDepthTitle: "深度效应",
	lgDepthDesc: "底部内阴影，模拟玻璃厚度。",
	lgRimTitle: "镜面高光",
	lgRimDesc: "边缘高光强度。",
	lgSheenTitle: "流动光泽",
	lgSheenDesc: "液面高光强度。",
	lgSpeedTitle: "流动速度",
	lgSpeedDesc: "液面高光移动一周的秒数，越小越快。",
	lgRadiusTitle: "圆角",
	lgRadiusDesc: "弹窗、菜单、输入框的玻璃圆角半径；24px 接近原版观感。",
	lgShadowTitle: "投影",
	lgShadowDesc: "容器在背景上的投影强度。",
	lgSaveFailed: "有个参数没能写入设置，请重试。",
	lgGroupMaterial: "材质",
	lgGroupEdge: "边缘",
	lgGroupLight: "光影"
};
/** English copy. */
const en$5 = {
	nav: "Appearance",
	title: "Appearance",
	intro: "Theme preference and art customization: wallpaper, accent, surface opacity, dark scrim and the liquid-glass material. Changes preview immediately and persist on save.",
	save: "Save",
	saving: "Saving…",
	reset: "Reset to defaults",
	dirty: "Unsaved changes",
	unavailable: "Appearance settings are unavailable",
	unavailableHint: "The connection is in memory mode, or the namespace is not exposed to the browser.",
	wallpaper: "Wallpaper",
	wallpaperHint: "URL or web-served path; empty disables the wallpaper.",
	"glass.off": "Opaque",
	"glass.light": "Light",
	"glass.frosted": "Frosted",
	"glass.mica": "Mica",
	accent: "Accent color",
	autoAccent: "Auto accent from wallpaper",
	surfaceOpacity: "Main surface opacity",
	sidebarOpacity: "Sidebar opacity",
	chatSurfaceOpacity: "Chat column opacity",
	inputOpacity: "Input opacity",
	codeBlockOpacity: "Code block opacity",
	darkSurfaceOpacity: "Dark surface opacity",
	gradient: "Tone gradient",
	gradientHint: "CSS gradient wash as the theme base; layered over the wallpaper (if any). Empty = none.",
	darkScrim: "Dark scrim",
	fontFamily: "Font family",
	codeFontFamily: "Code font",
	fontScale: "Font scale",
	fontScaleHint: "Scales the whole UI from 0.9× to 1.1×.",
	scrollbarAccent: "Accent scrollbar",
	vignette: "Vignette",
	preview: "Preview",
	previewing: "Previewing — click Save to keep, or Cancel preview to revert",
	cancelPreview: "Cancel preview",
	refineTitle: "Refinement (optional — nothing changes by default)",
	wallpaperTone: "Wallpaper tone",
	"tone.inherit": "Original",
	"tone.soft": "Soft",
	"tone.dim": "Dim",
	"tone.bright": "Bright",
	darkAccent: "Dark-mode accent",
	darkAccentHint: "Empty inherits the main accent in dark mode; set to override it there only.",
	darkAccentPlaceholder: "Empty = follow main accent",
	focusGlow: "Focus glow",
	accentPalette: "Harmony palette",
	accentPaletteHint: "Neighboring / complementary / triadic shades derived from the accent — click to pick.",
	presetTitle: "One-click presets",
	presetHint: "Clicking a preset applies its scheme to the whole interface at once and loads it into the form below (the wallpaper clears so the gradient becomes the base); press Save to keep it, or Cancel preview to revert.",
	myPresetName: "Name this look and save it as my preset",
	saveMyPreset: "Save as my preset",
	removeMyPreset: "Remove this preset",
	activePreset: "Current",
	previewBadge: "Preview",
	writeFailed: "Save failed: the settings were not written; this change was reverted.",
	loading: "Loading…",
	"preset.ink-teal.name": "Ink Teal",
	"preset.ink-teal.desc": "Teal-jade gradient — quiet and deep.",
	"preset.ink-blue.name": "Ink Blue",
	"preset.ink-blue.desc": "Deep ink-blue gradient — restrained.",
	"preset.dusty-rose.name": "Dusty Rose",
	"preset.dusty-rose.desc": "Dusty-lotus rose gradient — warm and gentle.",
	"preset.apricot-gold.name": "Apricot Gold",
	"preset.apricot-gold.desc": "Apricot-gold gradient — understated warmth.",
	"preset.mist-gray.name": "Mist Gray",
	"preset.mist-gray.desc": "Slate-mist gradient — cool and quiet.",
	"preset.ink-violet.name": "Ink Violet",
	"preset.ink-violet.desc": "Ink-violet gradient — quiet mystery.",
	"font.default.name": "Default",
	"font.default.desc": "Follow the system and theme fonts; no substitution.",
	"font.harmony.name": "Harmony",
	"font.harmony.desc": "HarmonyOS Sans UI + HarmonyOS Mono code — crisp and restrained.",
	"font.misans.name": "MiSans",
	"font.misans.desc": "MiSans UI + JetBrains Mono code — modern and clean.",
	"font.lxgw.name": "WenKai",
	"font.lxgw.desc": "LXGW WenKai UI (decorative kai) + WenKai Mono code — warm and literary.",
	"font.source-han.name": "Source Han",
	"font.source-han.desc": "Source Han Sans (Noto Sans SC) UI + Fira Code — steady and clear.",
	previewTitle: "Live preview",
	previewHint: "A mini UI that follows every parameter below in real time; hit Random inspiration for a harmonious palette.",
	randomInspiration: "Random inspiration",
	groupBackground: "Background",
	groupColor: "Color",
	groupSurface: "Surfaces",
	groupTypography: "Typography",
	groupReset: "Reset group",
	fontPreset: "Font pairing",
	fontPresetHint: "Apply a ui + code font pairing in one click; CJK stacks are built in, missing faces fall back automatically.",
	fontCustom: "Custom",
	previewingBar: "Press F2 to exit preview",
	lgTitle: "Liquid glass",
	lgIntro: "Swap surfaces for a liquid-glass material: edge refraction, dispersion, specular rim and a moving sheen. The stock dark background is kept.",
	lgToggleTitle: "Enable liquid glass",
	lgToggleDesc: "Takes over the selected surfaces; off restores the stock look.",
	lgPresetTitle: "Material presets",
	lgPresetDesc: "Apply a full set of values in one click; every value stays editable.",
	lgPresetClear: "Clear",
	lgPresetClearDesc: "Thin and transparent, pronounced refraction.",
	lgPresetFrosted: "Frosted",
	lgPresetFrostedDesc: "Balanced everyday material.",
	lgPresetThick: "Thick",
	lgPresetThickDesc: "Heavy glass, strong refraction and dispersion.",
	lgSurfacesTitle: "Surfaces",
	lgSurfacesDesc: "Choose which surfaces use the liquid-glass material.",
	lgSurface_dialog: "Dialogs",
	lgSurface_menu: "Menus",
	lgSurface_composer: "Composer",
	lgSurface_sidebar: "Sidebar",
	lgSurface_header: "Header",
	lgSurface_code: "Code blocks",
	lgResetTitle: "Reset",
	lgResetDesc: "Restore every liquid-glass value to its default.",
	lgReset: "Reset",
	lgNote: "Refraction and dispersion apply to dialogs, menus, the composer, the sidebar and the header only. The backdrop stays the stock dark one.",
	lgBaseTitle: "Translucency",
	lgBaseDesc: "0 keeps the stock dark base; higher values let more of the underlying content through the glass.",
	lgFillTitle: "Glass thickness",
	lgFillDesc: "Opacity of the glass body itself.",
	lgBlurTitle: "Blur",
	lgBlurDesc: "Backdrop blur radius.",
	lgSatTitle: "Saturation",
	lgSatDesc: "How strongly the backdrop colour is enriched.",
	lgBrightTitle: "Brightness",
	lgBrightDesc: "Overall lightness of the glass.",
	lgRhTitle: "Refraction height",
	lgRhDesc: "Width of the edge refraction band (refractionHeight in the reference library).",
	lgRaTitle: "Refraction amount",
	lgRaDesc: "How far the edge pushes the backdrop (refractionAmount in the reference library).",
	lgDispTitle: "Dispersion",
	lgDispDesc: "Red/blue channel split (chromaticAberration in the reference library).",
	lgDepthTitle: "Depth effect",
	lgDepthDesc: "Inner bottom shadow that suggests glass thickness.",
	lgRimTitle: "Specular rim",
	lgRimDesc: "Strength of the bright edge highlight.",
	lgSheenTitle: "Sheen",
	lgSheenDesc: "Strength of the moving liquid highlight.",
	lgSpeedTitle: "Sheen speed",
	lgSpeedDesc: "Seconds per sheen cycle; smaller is faster.",
	lgRadiusTitle: "Corner radius",
	lgRadiusDesc: "Corner radius of the dialog, menu and composer glass; 24px is close to stock.",
	lgShadowTitle: "Drop shadow",
	lgShadowDesc: "Strength of the shadow cast on the backdrop.",
	lgSaveFailed: "A value was not written to the settings. Please try again.",
	lgGroupMaterial: "Material",
	lgGroupEdge: "Edge",
	lgGroupLight: "Light"
};

//#endregion
//#region src/client/snapshot-store.ts
function createSnapshotStore(init) {
	let state$2 = init;
	const listeners = new Set();
	const publish = (next) => {
		const prev = state$2;
		state$2 = next;
		if (prev !== next) for (const fn of [...listeners]) fn(next, prev);
	};
	return {
		getSnapshot: () => state$2,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		update: (recipe) => publish(produce(state$2, recipe)),
		set: publish
	};
}
function produce(base, recipe) {
	const nodes = new Map();
	const byProxy = new Map();
	const written = new Set();
	let changed = false;
	const draftOf = (node, parent, key) => {
		const existing = nodes.get(node);
		if (existing !== void 0) return existing.proxy;
		const draft = {
			original: node,
			copy: shallowCopy(node),
			proxy: null,
			parent,
			key
		};
		draft.proxy = new Proxy(draft.copy, handler(draft));
		nodes.set(node, draft);
		byProxy.set(draft.proxy, draft);
		return draft.proxy;
	};
	/** Writing a node invalidates every ancestor snapshot on the path to the root. */
	const markChanged = (draft) => {
		let node = draft;
		while (node !== null) {
			written.add(node);
			if (node.parent !== null) node.parent.copy[node.key] = node.proxy;
			node = node.parent;
		}
	};
	const handler = (draft) => ({
		get(target, prop, receiver) {
			const value = Reflect.get(target, prop, receiver);
			if (isDraftable(value)) return draftOf(value, draft, prop);
			return value;
		},
		set(target, prop, value, receiver) {
			changed = true;
			markChanged(draft);
			return Reflect.set(target, prop, value, receiver);
		},
		deleteProperty(target, prop) {
			changed = true;
			markChanged(draft);
			return Reflect.deleteProperty(target, prop);
		}
	});
	const finalize = (draft) => {
		if (!written.has(draft)) return draft.original;
		for (const key of Reflect.ownKeys(draft.copy)) {
			const child = draft.copy[key];
			const childDraft = typeof child === "object" && child !== null ? byProxy.get(child) : void 0;
			if (childDraft !== void 0) draft.copy[key] = finalize(childDraft);
		}
		return draft.copy;
	};
	recipe(draftOf(base, null, ""));
	return changed ? finalize(nodes.get(base)) : base;
}
const isDraftable = (value) => typeof value === "object" && value !== null && (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const shallowCopy = (node) => Array.isArray(node) ? [...node] : { ...node };

//#endregion
//#region src/client/settings/contract.ts
const SHORTCUT_FIELDS = [
	"newConversation",
	"switchModel",
	"cycleThinking",
	"sendMessage",
	"newline",
	"usagePanel"
];
/** Structural equality for the model-shortcut list. */
const sameModelShortcuts = (a, b) => a.length === b.length && a.every((entry, index) => entry.combo === b[index]?.combo && entry.provider === b[index]?.provider && entry.model === b[index]?.model);
/** Bridges the ui-custom settings scope onto the section's staged form. */
var ShortcutsSettingsController = class {
	/** The projected snapshot store the section renders. */
	store;
	/** The current session's model catalog store. */
	models;
	values;
	draft;
	saving = false;
	error = null;
	alive = true;
	/**
	* @param scope - the bound settings scope for the ui-custom namespace.
	* @param defaults - loader-config shortcuts (fallback per unset field).
	* @param loadModels - loads the current session's model catalog ('' when none).
	*/
	constructor(scope, defaults, loadModels) {
		this.scope = scope;
		this.loadModels = loadModels;
		this.values = {
			...defaults,
			modelShortcuts: [...defaults.modelShortcuts]
		};
		this.draft = {
			...defaults,
			modelShortcuts: [...defaults.modelShortcuts]
		};
		this.models = createSnapshotStore({
			status: "idle",
			options: []
		});
		this.store = createSnapshotStore({
			status: "loading",
			writable: false,
			values: this.values,
			draft: this.draft,
			dirty: false,
			saving: false,
			error: null
		});
		this.sync();
	}
	/** Re-project from the scope snapshot (called on construction and scope changes). */
	sync() {
		const snapshot = this.scope.getSnapshot();
		const section = snapshot.value;
		const values = { ...this.values };
		for (const field of SHORTCUT_FIELDS) {
			const override = section?.[field];
			values[field] = override === void 0 ? this.values[field] : override;
		}
		values.defaultWorkspace = section?.defaultWorkspace ?? this.values.defaultWorkspace;
		values.modelShortcuts = section?.modelShortcuts ?? this.values.modelShortcuts;
		this.values = values;
		if (!this.dirty()) this.draft = {
			...values,
			modelShortcuts: [...values.modelShortcuts]
		};
		this.store.update((state$2) => {
			state$2.status = snapshot.status;
			state$2.writable = snapshot.writable;
			state$2.values = values;
			state$2.draft = this.draft;
			state$2.dirty = this.dirty();
			state$2.saving = this.saving;
			state$2.error = this.error;
		});
	}
	dirty() {
		return SHORTCUT_FIELDS.some((field) => this.draft[field] !== this.values[field]) || this.draft.defaultWorkspace !== this.values.defaultWorkspace || !sameModelShortcuts(this.draft.modelShortcuts, this.values.modelShortcuts);
	}
	publish() {
		this.store.update((state$2) => {
			state$2.values = this.values;
			state$2.draft = this.draft;
			state$2.dirty = this.dirty();
			state$2.saving = this.saving;
			state$2.error = this.error;
		});
	}
	/** Stage one standard field edit. */
	setDraft(field, spec) {
		this.draft = {
			...this.draft,
			[field]: spec.trim()
		};
		this.publish();
	}
	/** Stage the default workspace for the new-conversation shortcut. */
	setDefaultWorkspace(workspaceId) {
		this.draft = {
			...this.draft,
			defaultWorkspace: workspaceId
		};
		this.publish();
	}
	/** Stage a new (unbound) model shortcut row. */
	addModelShortcut() {
		this.draft = {
			...this.draft,
			modelShortcuts: [...this.draft.modelShortcuts, {
				combo: "",
				provider: "",
				model: ""
			}]
		};
		this.publish();
	}
	/** Stage removal of one model shortcut row. */
	removeModelShortcut(index) {
		const next = [...this.draft.modelShortcuts];
		next.splice(index, 1);
		this.draft = {
			...this.draft,
			modelShortcuts: next
		};
		this.publish();
	}
	/** Stage one model shortcut's key combo. */
	setModelShortcutCombo(index, combo) {
		this.draft = {
			...this.draft,
			modelShortcuts: this.draft.modelShortcuts.map((entry, i) => i === index ? {
				...entry,
				combo: combo.trim()
			} : entry)
		};
		this.publish();
	}
	/** Stage one model shortcut's target model. */
	setModelShortcutTarget(index, provider, model) {
		this.draft = {
			...this.draft,
			modelShortcuts: this.draft.modelShortcuts.map((entry, i) => i === index ? {
				...entry,
				provider,
				model
			} : entry)
		};
		this.publish();
	}
	/** Stage the field back to its effective value (clears the edit). */
	resetField(field) {
		this.setDraft(field, this.values[field]);
	}
	/** Write every changed field through the scope ('' → unset). */
	async save() {
		if (!this.dirty() || this.saving) return;
		this.saving = true;
		this.error = null;
		this.publish();
		let failed = false;
		try {
			for (const field of SHORTCUT_FIELDS) {
				const next = this.draft[field];
				if (next === this.values[field]) continue;
				const ok = next === "" ? await this.scope.unset(field) : await this.scope.set(field, next);
				if (ok === false) {
					failed = true;
					break;
				}
			}
			if (!failed) {
				const nextWorkspace = this.draft.defaultWorkspace;
				if (nextWorkspace !== this.values.defaultWorkspace) {
					const ok = nextWorkspace === "" ? await this.scope.unset("defaultWorkspace") : await this.scope.set("defaultWorkspace", nextWorkspace);
					if (ok === false) failed = true;
				}
			}
			if (!failed) {
				const nextModels = this.draft.modelShortcuts;
				if (!sameModelShortcuts(nextModels, this.values.modelShortcuts)) {
					const ok = nextModels.length === 0 ? await this.scope.unset("modelShortcuts") : await this.scope.set("modelShortcuts", nextModels.map((entry) => ({ ...entry })));
					if (ok === false) failed = true;
				}
			}
		} finally {
			this.saving = false;
			if (failed) {
				this.error = "write";
				this.draft = {
					...this.values,
					modelShortcuts: [...this.values.modelShortcuts]
				};
			}
			this.sync();
		}
	}
	/** Load the current session's model catalog into {@link models}. */
	async refreshModels() {
		if (!this.alive) return;
		this.models.update((state$2) => {
			state$2.status = "loading";
		});
		try {
			const options = await this.loadModels();
			if (!this.alive) return;
			this.models.update((state$2) => {
				state$2.status = "ready";
				state$2.options = options;
			});
		} catch {
			if (!this.alive) return;
			this.models.update((state$2) => {
				state$2.status = "error";
				state$2.options = [];
			});
		}
	}
	/** Wire the controller: subscribe the scope and expose the form actions. */
	mount() {
		const dispose = this.scope.subscribe(() => this.sync());
		return {
			dispose: () => {
				this.alive = false;
				dispose();
			},
			actions: {
				setDraft: (field, spec) => this.setDraft(field, spec),
				setDefaultWorkspace: (workspaceId) => this.setDefaultWorkspace(workspaceId),
				addModelShortcut: () => this.addModelShortcut(),
				removeModelShortcut: (index) => this.removeModelShortcut(index),
				setModelShortcutCombo: (index, combo) => this.setModelShortcutCombo(index, combo),
				setModelShortcutTarget: (index, provider, model) => this.setModelShortcutTarget(index, provider, model),
				save: () => {
					this.save();
				},
				resetField: (field) => this.resetField(field)
			}
		};
	}
};

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\settings\ShortcutsSection.module.css.mjs
const css$14 = ".ShortcutsSection_section{display:flex;flex-direction:column;gap:var(--dsu-space-3, 12px)}.ShortcutsSection_heading{margin:0;font-size:16px;line-height:24px;font-weight:600}.ShortcutsSection_intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.ShortcutsSection_rows{display:flex;flex-direction:column;gap:var(--dsu-space-2, 8px)}.ShortcutsSection_row{display:flex;align-items:center;gap:10px}.ShortcutsSection_label{flex:none;width:var(--dsu-label-col, 140px);font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}.ShortcutsSection_capture{flex:0 1 220px;min-width:120px;height:var(--dsu-control-h, 32px);padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-markdown-code-block, var(--ds-font-family-code, monospace));font-size:12px;line-height:20px;text-align:left;cursor:pointer}.ShortcutsSection_capture:hover:not(:disabled){border-color:var(--dsw-alias-border-l3)}.ShortcutsSection_captureRecording{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent)}.ShortcutsSection_capture:disabled{cursor:default;opacity:.6}.ShortcutsSection_reset{height:28px;padding:0 10px;border:none;border-radius:6px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:28px;cursor:pointer}.ShortcutsSection_reset:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.ShortcutsSection_reset:disabled{cursor:default;opacity:.5}.ShortcutsSection_footer{display:flex;align-items:center;justify-content:flex-end;gap:12px}.ShortcutsSection_dirty{font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary)}.ShortcutsSection_save{height:30px;padding:0 14px;border:none;border-radius:6px;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-size:13px;line-height:30px;cursor:pointer}.ShortcutsSection_save:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}.ShortcutsSection_save:disabled{cursor:default;opacity:.5}.ShortcutsSection_unavailable{padding:12px 0}.ShortcutsSection_unavailable p{margin:0}.ShortcutsSection_unavailableHint{margin-top:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.ShortcutsSection_rowDesc{margin:-6px 0 0 calc(var(--dsu-label-col, 140px) + 10px);font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.ShortcutsSection_selector,.ShortcutsSection_modelTarget{flex:0 1 260px;min-width:140px;height:var(--dsu-control-h, 32px);display:inline-flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);font-size:13px;text-align:left;cursor:pointer}.ShortcutsSection_selector:hover:not(:disabled),.ShortcutsSection_modelTarget:hover:not(:disabled){border-color:var(--dsw-alias-border-l3)}.ShortcutsSection_selector:disabled,.ShortcutsSection_modelTarget:disabled{cursor:default;opacity:.6}.ShortcutsSection_chevron{flex:none;color:var(--dsw-alias-label-tertiary)}.ShortcutsSection_modelBlock{display:flex;flex-direction:column;gap:8px;margin-top:6px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent)}.ShortcutsSection_modelTitle{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}.ShortcutsSection_modelDesc,.ShortcutsSection_modelEmpty{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.ShortcutsSection_modelList{display:flex;flex-direction:column;gap:8px}.ShortcutsSection_modelRow{display:flex;align-items:center;gap:8px}.ShortcutsSection_modelRow .ShortcutsSection_capture{flex:0 1 200px}.ShortcutsSection_modelRemove{flex:none;width:28px;height:28px;border:none;border-radius:6px;background:none;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:28px;cursor:pointer}.ShortcutsSection_modelRemove:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}.ShortcutsSection_modelRemove:disabled{cursor:default;opacity:.5}.ShortcutsSection_modelAdd{align-self:flex-start;height:28px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:26px;cursor:pointer}.ShortcutsSection_modelAdd:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.ShortcutsSection_modelAdd:disabled{cursor:default;opacity:.5}.ShortcutsSection_skeleton{display:flex;flex-direction:column;gap:10px;padding:12px 0}.ShortcutsSection_skeletonRow{height:32px;border-radius:var(--dsu-radius, 8px);background:linear-gradient(90deg,var(--dsw-alias-bg-module-platform) 25%,color-mix(in srgb,var(--dsw-alias-bg-module-platform) 60%,var(--dsw-alias-bg-base)) 50%,var(--dsw-alias-bg-module-platform) 75%);background-size:200% 100%;animation:ShortcutsSection_dsuSkeleton 1.4s ease-in-out infinite}@keyframes ShortcutsSection_dsuSkeleton{0%{background-position:200% 0}to{background-position:-200% 0}}@media(prefers-reduced-motion:reduce){.ShortcutsSection_skeletonRow{animation:none}}.ShortcutsSection_writeError{margin:0;padding:8px 10px;border-radius:var(--dsu-control-radius, 6px);border:1px solid var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary)}.ShortcutsSection_srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}@media(max-width:560px){.ShortcutsSection_row{flex-wrap:wrap}.ShortcutsSection_label{width:100%}.ShortcutsSection_rowDesc{margin-left:0}.ShortcutsSection_capture,.ShortcutsSection_selector,.ShortcutsSection_modelTarget{flex:1 1 auto;min-width:0}}";
const tagId$14 = "@linrx-223/dsh-messy-ui/ShortcutsSection.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$14) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$14;
	tag.textContent = css$14;
	document.head.appendChild(tag);
}
var ShortcutsSection_default = {
	section: "ShortcutsSection_section",
	heading: "ShortcutsSection_heading",
	intro: "ShortcutsSection_intro",
	rows: "ShortcutsSection_rows",
	row: "ShortcutsSection_row",
	label: "ShortcutsSection_label",
	capture: "ShortcutsSection_capture",
	captureRecording: "ShortcutsSection_captureRecording",
	reset: "ShortcutsSection_reset",
	footer: "ShortcutsSection_footer",
	dirty: "ShortcutsSection_dirty",
	save: "ShortcutsSection_save",
	unavailable: "ShortcutsSection_unavailable",
	unavailableHint: "ShortcutsSection_unavailableHint",
	rowDesc: "ShortcutsSection_rowDesc",
	selector: "ShortcutsSection_selector",
	modelTarget: "ShortcutsSection_modelTarget",
	chevron: "ShortcutsSection_chevron",
	modelBlock: "ShortcutsSection_modelBlock",
	modelTitle: "ShortcutsSection_modelTitle",
	modelDesc: "ShortcutsSection_modelDesc",
	modelEmpty: "ShortcutsSection_modelEmpty",
	modelList: "ShortcutsSection_modelList",
	modelRow: "ShortcutsSection_modelRow",
	modelRemove: "ShortcutsSection_modelRemove",
	modelAdd: "ShortcutsSection_modelAdd",
	skeleton: "ShortcutsSection_skeleton",
	skeletonRow: "ShortcutsSection_skeletonRow",
	dsuSkeleton: "ShortcutsSection_dsuSkeleton",
	writeError: "ShortcutsSection_writeError",
	srOnly: "ShortcutsSection_srOnly"
};

//#endregion
//#region src/client/settings/KeyCapture.tsx
/** Modifier keys never form a combo on their own (the real key comes next). */
const MODIFIER_KEYS = new Set([
	"Shift",
	"Control",
	"Alt",
	"Meta",
	"CapsLock"
]);
/**
* Render the recorder button.
* @param props - recorder props.
* @returns the button element.
*/
function KeyCapture({ value, onChange, t, disabled, id }) {
	const [recording, setRecording] = (0, react.useState)(false);
	const onChangeRef = (0, react.useRef)(onChange);
	onChangeRef.current = onChange;
	(0, react.useEffect)(() => {
		if (!recording) return;
		const onKeyDown = (event) => {
			if (event.key === "Tab") return;
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				setRecording(false);
				return;
			}
			if (MODIFIER_KEYS.has(event.key)) return;
			event.preventDefault();
			event.stopPropagation();
			const spec = specFromEvent(event);
			if (spec !== null) {
				onChangeRef.current(spec);
				setRecording(false);
			}
		};
		window.addEventListener("keydown", onKeyDown, true);
		return () => window.removeEventListener("keydown", onKeyDown, true);
	}, [recording]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		type: "button",
		id,
		className: recording ? `${ShortcutsSection_default.capture} ${ShortcutsSection_default.captureRecording}` : ShortcutsSection_default.capture,
		disabled,
		"aria-label": t("record"),
		"aria-pressed": recording,
		onClick: () => setRecording(true),
		children: recording ? t("comboHint") : value === "" ? t("comboHint") : value
	}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		className: ShortcutsSection_default.srOnly,
		role: "status",
		children: recording ? t("recording") : ""
	})] });
}

//#endregion
//#region src/client/settings/ShortcutsSection.tsx
/** The rows, in display order. */
const ROWS = [
	{
		field: "newConversation",
		label: "newConversation"
	},
	{
		field: "switchModel",
		label: "switchModel"
	},
	{
		field: "cycleThinking",
		label: "cycleThinking"
	},
	{
		field: "sendMessage",
		label: "sendMessage"
	},
	{
		field: "newline",
		label: "newline"
	},
	{
		field: "usagePanel",
		label: "usagePanel"
	}
];
/**
* Render the shortcuts section content.
* @param props - composed slot props + injected controller face.
*/
function ShortcutsSection({ t, useShortcuts, useWorkspaces, useModels, setDraft, save, resetField, setDefaultWorkspace, addModelShortcut, removeModelShortcut, setModelShortcutCombo, setModelShortcutTarget, usageAvailable }) {
	const state$2 = useShortcuts((value) => value);
	const workspaces = useWorkspaces((value) => value);
	const models = useModels((value) => value);
	const editable = state$2.writable && !state$2.saving;
	const [wsOpen, setWsOpen] = (0, react.useState)(false);
	const [modelOpen, setModelOpen] = (0, react.useState)(null);
	const items = workspaces?.items ?? [];
	const rows = ROWS.filter((row) => row.field !== "usagePanel" || usageAvailable);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: ShortcutsSection_default.section,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
				className: ShortcutsSection_default.heading,
				children: t("title")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: ShortcutsSection_default.intro,
				children: t("intro")
			}),
			state$2.status === "loading" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ShortcutsSection_default.skeleton,
				"aria-busy": "true",
				"aria-label": t("loading"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: ShortcutsSection_default.skeletonRow }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: ShortcutsSection_default.skeletonRow }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: ShortcutsSection_default.skeletonRow })
				]
			}) : state$2.status === "unavailable" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ShortcutsSection_default.unavailable,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("unavailable") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: ShortcutsSection_default.unavailableHint,
					children: t("unavailableHint")
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ShortcutsSection_default.rows,
				children: [
					state$2.error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ShortcutsSection_default.writeError,
						role: "alert",
						children: t("saveFailed")
					}) : null,
					rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ShortcutsSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: ShortcutsSection_default.label,
								htmlFor: `shortcut-${row.field}`,
								children: t(row.label)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyCapture, {
								id: `shortcut-${row.field}`,
								value: state$2.draft[row.field],
								onChange: (spec) => setDraft(row.field, spec),
								t,
								disabled: !editable
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: ShortcutsSection_default.reset,
								disabled: !editable,
								onClick: () => resetField(row.field),
								children: t("reset")
							})
						]
					}, row.field)),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ShortcutsSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: ShortcutsSection_default.label,
							htmlFor: "default-workspace",
							children: t("defaultWorkspaceTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
							open: wsOpen,
							onClose: () => {
								setWsOpen(false);
							},
							items: [{
								id: "",
								label: t("defaultWorkspaceNone")
							}, ...items.map((workspace) => ({
								id: workspace.workspaceId,
								label: workspace.title
							}))],
							selectedId: state$2.draft.defaultWorkspace,
							onSelect: (id) => {
								setWsOpen(false);
								setDefaultWorkspace(id);
							},
							align: "end",
							portal: true,
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								id: "default-workspace",
								className: ShortcutsSection_default.selector,
								"aria-haspopup": "menu",
								"aria-expanded": wsOpen,
								disabled: !editable,
								onClick: () => {
									setWsOpen((value) => !value);
								},
								children: [state$2.draft.defaultWorkspace === "" ? t("defaultWorkspaceNone") : items.find((workspace) => workspace.workspaceId === state$2.draft.defaultWorkspace)?.title ?? state$2.draft.defaultWorkspace, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: ShortcutsSection_default.chevron })]
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: ShortcutsSection_default.rowDesc,
						children: t("defaultWorkspaceDesc")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ShortcutsSection_default.modelBlock,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ShortcutsSection_default.modelTitle,
								children: t("modelShortcutTitle")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ShortcutsSection_default.modelDesc,
								children: t("modelShortcutDesc")
							}),
							state$2.draft.modelShortcuts.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ShortcutsSection_default.modelEmpty,
								children: t("modelShortcutEmpty")
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: ShortcutsSection_default.modelList,
								children: state$2.draft.modelShortcuts.map((entry, index) => {
									const target = models.options.find((option) => option.provider === entry.provider && option.model === entry.model);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: ShortcutsSection_default.modelRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyCapture, {
												id: `model-shortcut-${index}`,
												value: entry.combo,
												onChange: (spec) => setModelShortcutCombo(index, spec),
												t,
												disabled: !editable
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
												open: modelOpen === index,
												onClose: () => {
													setModelOpen(null);
												},
												items: models.options.map((option) => ({
													id: `${option.provider}:${option.model}`,
													label: option.label
												})),
												selectedId: entry.provider === "" || entry.model === "" ? "" : `${entry.provider}:${entry.model}`,
												onSelect: (id) => {
													setModelOpen(null);
													const separator = id.indexOf(":");
													if (separator > 0) setModelShortcutTarget(index, id.slice(0, separator), id.slice(separator + 1));
												},
												align: "end",
												portal: true,
												anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: ShortcutsSection_default.modelTarget,
													"aria-haspopup": "menu",
													"aria-expanded": modelOpen === index,
													disabled: !state$2.writable || models.options.length === 0,
													onClick: () => {
														setModelOpen((current) => current === index ? null : index);
													},
													children: [entry.provider === "" || entry.model === "" ? t("modelShortcutPickTarget") : target?.label ?? `${entry.provider} / ${entry.model}`, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: ShortcutsSection_default.chevron })]
												})
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: ShortcutsSection_default.modelRemove,
												"aria-label": t("modelShortcutRemove"),
												disabled: !editable,
												onClick: () => removeModelShortcut(index),
												children: "✕"
											})
										]
									}, index);
								})
							}),
							models.status === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ShortcutsSection_default.modelDesc,
								children: t("modelCatalogUnavailable")
							}),
							models.status === "ready" && models.options.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ShortcutsSection_default.modelDesc,
								children: t("modelCatalogEmpty")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: ShortcutsSection_default.modelAdd,
								disabled: !editable,
								onClick: addModelShortcut,
								children: t("modelShortcutAdd")
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ShortcutsSection_default.footer,
				children: [state$2.dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ShortcutsSection_default.dirty,
					children: t("dirty")
				}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: ShortcutsSection_default.save,
					disabled: !state$2.dirty || !editable,
					onClick: save,
					children: state$2.saving ? t("saving") : t("save")
				})]
			})
		]
	});
}

//#endregion
//#region src/client/font-presets.ts
/** The stock look: no override, the theme's own stacks win. */
const DEFAULT_PRESET = {
	id: "default",
	nameKey: "font.default.name",
	descriptionKey: "font.default.desc",
	uiFont: "",
	codeFont: ""
};
/** HarmonyOS Sans (SC 版覆盖中文) + 鸿蒙等宽，清爽克制。 */
const HARMONY = {
	id: "harmony",
	nameKey: "font.harmony.name",
	descriptionKey: "font.harmony.desc",
	uiFont: "'HarmonyOS Sans SC', 'HarmonyOS Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, sans-serif",
	codeFont: "'HarmonyOS Sans Mono', 'JetBrains Mono', 'Cascadia Code', Consolas, 'PingFang SC', monospace"
};
/** 小米 MiSans（中文优化）+ JetBrains Mono，现代利落。 */
const MISANS = {
	id: "misans",
	nameKey: "font.misans.name",
	descriptionKey: "font.misans.desc",
	uiFont: "'MiSans', 'HarmonyOS Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
	codeFont: "'JetBrains Mono', 'Cascadia Code', Consolas, 'MiSans', monospace"
};
/** 霞鹜文楷：楷体装饰风界面 + 文楷等宽代码，温润书卷气。 */
const LXGW = {
	id: "lxgw",
	nameKey: "font.lxgw.name",
	descriptionKey: "font.lxgw.desc",
	uiFont: "'LXGW WenKai', '霞鹜文楷', 'Kaiti SC', 'STKaiti', 'KaiTi', serif",
	codeFont: "'LXGW WenKai Mono', 'LXGW WenKai', 'JetBrains Mono', Consolas, monospace"
};
/** 思源黑体（Noto/Source Han Sans SC）+ Fira Code，稳重清晰。 */
const SOURCE_HAN = {
	id: "source-han",
	nameKey: "font.source-han.name",
	descriptionKey: "font.source-han.desc",
	uiFont: "'Source Han Sans SC', 'Noto Sans SC', 'HarmonyOS Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
	codeFont: "'Fira Code', 'JetBrains Mono', 'Cascadia Code', Consolas, 'Noto Sans SC', monospace"
};
/** All shipped font pairings, in display order. */
const FONT_PRESETS = [
	DEFAULT_PRESET,
	HARMONY,
	MISANS,
	LXGW,
	SOURCE_HAN
];
/** Id → font-preset lookup. */
const FONT_PRESET_MAP = new Map(FONT_PRESETS.map((preset) => [preset.id, preset]));
/**
* Resolve a font pairing to its theme fields.
* @param id - preset id ('' / unknown / 'default' resolve to the neutral pair).
* @returns the partial config fields for `fontFamily` / `codeFontFamily`.
*/
function resolveFontPreset(id) {
	const preset = (id === void 0 || id === "" ? void 0 : FONT_PRESET_MAP.get(id)) ?? DEFAULT_PRESET;
	return {
		fontFamily: preset.uiFont,
		codeFontFamily: preset.codeFont
	};
}

//#endregion
//#region src/client/preview-bar.ts
/**
* Preview-mode visibility store: a tiny module-level HostObservable so the
* floating preview bar (shell.overlay) can appear when the appearance draft is
* previewed on the document. The bar is shown by the appearance controller on
* preview / preset-apply and hidden when the preview is saved, cancelled, or
* invalidated — independent from the controller's `previewing` flag, because
* "back to settings" keeps the draft staged while the bar itself disappears.
*/
const state = {
	visible: false,
	listeners: new Set()
};
const notify = () => {
	for (const listener of [...state.listeners]) listener();
};
/** HostObservable<boolean> face the preview bar entry binds. */
const previewBar = {
	getSnapshot: () => state.visible,
	subscribe: (listener) => {
		state.listeners.add(listener);
		return () => state.listeners.delete(listener);
	},
	show: () => {
		state.visible = true;
		notify();
	},
	hide: () => {
		if (!state.visible) return;
		state.visible = false;
		notify();
	}
};

//#endregion
//#region src/client/theme-section.ts
const GLASS_LEVELS = [
	"off",
	"light",
	"frosted",
	"mica"
];
const isGlassLevel = (value) => typeof value === "string" && GLASS_LEVELS.includes(value);
/** The material fields the section actually carries (absent ones stay absent). */
function presentLiquidGlass(section) {
	const out = {};
	for (const field of LG_FIELDS) {
		const value = section[field];
		if (value !== void 0) out[field] = value;
	}
	return out;
}
/**
* Merge a theme section over the normalized loader config.
* @param normalized - the loader-layer normalized config (fallback).
* @param section - the settings scope's resolved theme section.
* @param overlay - what the loader layer pins regardless of the section.
* @returns the effective config the applier should render.
*/
function configFromThemeSection(normalized, section, overlay = {}) {
	if (section === void 0) return normalized;
	const { darkSurfaceOpacity,...rest } = normalized;
	const stringField = (value, fallback) => value !== void 0 && value !== "" ? value : fallback;
	const glass = isGlassLevel(section.glass) ? section.glass : normalized.glass;
	return {
		...rest,
		wallpaperBlur: resolveGlass({
			glass,
			wallpaperBlur: overlay.pinnedBlur ? normalized.wallpaperBlur : void 0
		}).blur,
		glass,
		darkSurfaceOpacity: section.darkSurfaceOpacity ?? section.surfaceOpacity ?? darkSurfaceOpacity ?? 100,
		wallpaper: stringField(section.wallpaper, normalized.wallpaper),
		accent: stringField(section.accent, normalized.accent),
		autoAccent: section.autoAccent ?? normalized.autoAccent,
		surfaceOpacity: section.surfaceOpacity ?? normalized.surfaceOpacity,
		sidebarOpacity: section.sidebarOpacity ?? normalized.sidebarOpacity,
		chatSurfaceOpacity: section.chatSurfaceOpacity ?? normalized.chatSurfaceOpacity,
		inputOpacity: section.inputOpacity ?? normalized.inputOpacity,
		codeBlockOpacity: section.codeBlockOpacity ?? normalized.codeBlockOpacity,
		gradient: stringField(section.gradient, normalized.gradient),
		darkScrim: section.darkScrim ?? normalized.darkScrim,
		fontFamily: stringField(section.fontFamily, normalized.fontFamily),
		codeFontFamily: stringField(section.codeFontFamily, normalized.codeFontFamily),
		fontScale: section.fontScale ?? normalized.fontScale,
		scrollbarAccent: section.scrollbarAccent ?? normalized.scrollbarAccent,
		vignette: section.vignette ?? normalized.vignette,
		cornerRadius: isCornerRadius(section.cornerRadius) ? section.cornerRadius : normalized.cornerRadius,
		surfaceShadow: isSurfaceShadow(section.surfaceShadow) ? section.surfaceShadow : normalized.surfaceShadow,
		focusGlow: isFocusGlow(section.focusGlow) ? section.focusGlow : normalized.focusGlow,
		wallpaperTone: isWallpaperTone(section.wallpaperTone) ? section.wallpaperTone : normalized.wallpaperTone,
		darkAccent: stringField(section.darkAccent, normalized.darkAccent),
		...normalizeLiquidGlass({
			...normalized,
			...presentLiquidGlass(section)
		})
	};
}

//#endregion
//#region src/client/appearance/controller.ts
const THEME_FIELDS = [
	"wallpaper",
	"glass",
	"accent",
	"autoAccent",
	"surfaceOpacity",
	"sidebarOpacity",
	"chatSurfaceOpacity",
	"inputOpacity",
	"codeBlockOpacity",
	"darkSurfaceOpacity",
	"gradient",
	"darkScrim",
	"fontFamily",
	"codeFontFamily",
	"fontScale",
	"scrollbarAccent",
	"vignette",
	"cornerRadius",
	"surfaceShadow",
	"focusGlow",
	"wallpaperTone",
	"darkAccent"
];
/** Field list per group — drives the group reset. */
const GROUP_FIELDS = {
	background: [
		"wallpaper",
		"glass",
		"gradient",
		"darkScrim",
		"wallpaperTone"
	],
	color: [
		"accent",
		"autoAccent",
		"darkAccent"
	],
	surface: [
		"surfaceOpacity",
		"sidebarOpacity",
		"chatSurfaceOpacity",
		"inputOpacity",
		"codeBlockOpacity",
		"darkSurfaceOpacity"
	],
	typography: [
		"fontFamily",
		"codeFontFamily",
		"fontScale"
	],
	refine: [
		"cornerRadius",
		"surfaceShadow",
		"focusGlow",
		"scrollbarAccent",
		"vignette"
	]
};
/** Neutral (stock-look) value per group field — what 恢复本组默认 writes. */
const GROUP_NEUTRALS = {
	background: {
		wallpaper: DEFAULTS.wallpaper,
		glass: DEFAULTS.glass,
		gradient: DEFAULTS.gradient,
		darkScrim: DEFAULTS.darkScrim,
		wallpaperTone: DEFAULTS.wallpaperTone
	},
	color: {
		accent: DEFAULTS.accent,
		autoAccent: DEFAULTS.autoAccent,
		darkAccent: DEFAULTS.darkAccent
	},
	surface: {
		surfaceOpacity: DEFAULTS.surfaceOpacity,
		sidebarOpacity: DEFAULTS.sidebarOpacity,
		chatSurfaceOpacity: DEFAULTS.chatSurfaceOpacity,
		inputOpacity: DEFAULTS.inputOpacity,
		codeBlockOpacity: DEFAULTS.codeBlockOpacity,
		darkSurfaceOpacity: 100
	},
	typography: {
		fontFamily: DEFAULTS.fontFamily,
		codeFontFamily: DEFAULTS.codeFontFamily,
		fontScale: DEFAULTS.fontScale
	},
	refine: {
		cornerRadius: DEFAULTS.cornerRadius,
		surfaceShadow: DEFAULTS.surfaceShadow,
		focusGlow: DEFAULTS.focusGlow,
		scrollbarAccent: DEFAULTS.scrollbarAccent,
		vignette: DEFAULTS.vignette
	}
};
/** Serialize a user preset record for the settings document. */
const serializeMyPreset = (name, config) => JSON.stringify({
	name,
	config
});
/** Map a theme section to a partial config, dropping undefined fields. */
function themeSectionToPartial(section) {
	const out = {};
	for (const field of THEME_FIELDS) {
		const value = section[field];
		if (value !== void 0) out[field] = value;
	}
	return out;
}
/** Parse the settings document's myPresets dict into records (lenient). */
function parseMyPresets(raw) {
	if (typeof raw !== "object" || raw === null) return [];
	const out = [];
	for (const [id, value] of Object.entries(raw)) {
		if (typeof value !== "string") continue;
		try {
			const parsed = JSON.parse(value);
			const name = typeof parsed.name === "string" && parsed.name !== "" ? parsed.name : id;
			if (typeof parsed.config !== "object" || parsed.config === null) continue;
			out.push({
				id,
				name,
				config: parsed.config
			});
		} catch {}
	}
	return out;
}
const themeOf = (config) => ({
	wallpaper: config.wallpaper,
	glass: config.glass,
	accent: config.accent,
	autoAccent: config.autoAccent,
	surfaceOpacity: config.surfaceOpacity,
	sidebarOpacity: config.sidebarOpacity,
	chatSurfaceOpacity: config.chatSurfaceOpacity,
	inputOpacity: config.inputOpacity,
	codeBlockOpacity: config.codeBlockOpacity,
	darkSurfaceOpacity: config.darkSurfaceOpacity,
	gradient: config.gradient,
	darkScrim: config.darkScrim,
	fontFamily: config.fontFamily,
	codeFontFamily: config.codeFontFamily,
	fontScale: config.fontScale,
	scrollbarAccent: config.scrollbarAccent,
	vignette: config.vignette,
	cornerRadius: config.cornerRadius,
	surfaceShadow: config.surfaceShadow,
	focusGlow: config.focusGlow,
	wallpaperTone: config.wallpaperTone,
	darkAccent: config.darkAccent
});
/** Bridges the ui-custom settings scope onto the appearance form. */
var AppearanceSettingsController = class {
	store;
	values;
	draft;
	/** The saved theme and the draft as full configs (see AppearanceSettingsState.shown). */
	valuesConfig;
	draftConfig;
	shown;
	/**
	* The scope's resolved section as last seen. It carries what the draft does
	* not — the liquid-glass material and the other non-theme settings — so a
	* draft rendered to the document keeps everything the saved theme has.
	*/
	savedSection;
	/** Whether the user staged a field edit; the draft follows the scope until then. */
	touched = false;
	saving = false;
	previewing = false;
	/**
	* The gallery card the previewed theme was loaded from. Equality alone
	* cannot keep a card current: the first slider tick after a preset click
	* makes the theme equal to no preset, and the「当前」marker would vanish
	* exactly when the user starts tuning (see recomputeActivePreset).
	*/
	source = null;
	error = null;
	/**
	* @param scope - the bound settings scope for the ui-custom namespace.
	* @param defaults - the normalized loader config (fallback for absent fields).
	* @param onPreview - applies a merged config to the document (preview/cancel).
	* @param overlay - what the loader layer pins regardless of the section.
	*/
	constructor(scope, defaults, onPreview, overlay = {}) {
		this.scope = scope;
		this.defaults = defaults;
		this.onPreview = onPreview;
		this.overlay = overlay;
		this.valuesConfig = configFromThemeSection(this.defaults, scope.getSnapshot().value, overlay);
		this.savedSection = scope.getSnapshot().value;
		this.values = themeOf(this.valuesConfig);
		this.draft = { ...this.values };
		this.draftConfig = this.valuesConfig;
		this.shown = this.valuesConfig;
		this.store = createSnapshotStore({
			status: "loading",
			writable: false,
			values: this.values,
			draft: this.draft,
			draftConfig: this.draftConfig,
			shown: this.shown,
			dirty: false,
			saving: false,
			error: null,
			previewing: false,
			myPresets: [],
			activePreset: null,
			section: this.savedSection
		});
		this.sync();
	}
	sync() {
		const snapshot = this.scope.getSnapshot();
		const previousSection = this.savedSection;
		const previousTheme = previousSection === void 0 ? void 0 : themeOf(configFromThemeSection(this.defaults, previousSection, this.overlay));
		this.savedSection = snapshot.value;
		this.valuesConfig = configFromThemeSection(this.defaults, snapshot.value, this.overlay);
		this.values = themeOf(this.valuesConfig);
		if (!this.touched) {
			this.draft = { ...this.values };
			this.draftConfig = this.valuesConfig;
			this.source = null;
		}
		const themeChanged = previousTheme === void 0 || THEME_FIELDS.some((field) => previousTheme[field] !== this.values[field]);
		const equal = (a, b) => {
			if (a === b) return true;
			if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
			return JSON.stringify(a) === JSON.stringify(b);
		};
		const before = previousSection ?? {};
		const after = snapshot.value ?? {};
		const changedKeys = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((key) => !equal(before[key], after[key]));
		const materialOnly = changedKeys.length > 0 && changedKeys.every((key) => LG_FIELDS.includes(key));
		if (changedKeys.length === 0) if (this.previewing && this.touched) {
			this.shown = this.draftConfig;
			this.onPreview(this.shown);
		} else this.shown = this.valuesConfig;
		else if (!themeChanged && this.previewing && this.touched && materialOnly) {
			this.draftConfig = configFromThemeSection(this.defaults, {
				...this.savedSection,
				...this.draft
			}, this.overlay);
			this.shown = this.draftConfig;
			this.onPreview(this.draftConfig);
		} else {
			this.previewing = false;
			this.shown = this.valuesConfig;
			previewBar.hide();
		}
		const myPresets = parseMyPresets(snapshot.value?.myPresets);
		this.store.update((state$2) => {
			state$2.status = snapshot.status;
			state$2.writable = snapshot.writable;
			state$2.values = this.values;
			state$2.draft = this.draft;
			state$2.draftConfig = this.draftConfig;
			state$2.shown = this.shown;
			state$2.dirty = this.dirty();
			state$2.saving = this.saving;
			state$2.error = this.error;
			state$2.previewing = this.previewing;
			state$2.myPresets = myPresets;
			state$2.activePreset = this.recomputeActivePreset(myPresets);
			state$2.section = this.savedSection;
		});
	}
	dirty() {
		return THEME_FIELDS.some((field) => this.draft[field] !== this.values[field]);
	}
	publish() {
		this.store.update((state$2) => {
			state$2.values = this.values;
			state$2.draft = this.draft;
			state$2.draftConfig = this.draftConfig;
			state$2.shown = this.shown;
			state$2.dirty = this.dirty();
			state$2.saving = this.saving;
			state$2.error = this.error;
			state$2.previewing = this.previewing;
			state$2.activePreset = this.recomputeActivePreset(state$2.myPresets);
			state$2.section = this.savedSection;
		});
	}
	/**
	* The preset (shipped or user) whose card is current — framed in the
	* gallery, painting the theme on screen. That is the preset the theme
	* equals outright; while a preview is on and the user has tuned the theme
	* past any preset, it is the card the theme was loaded from, which keeps
	* mirroring the draft (a slider tick must not blank the marker). Once the
	* preview is cancelled the document shows the saved theme again, so the
	* badge follows it (the draft stays staged, but it is no longer what the
	* user is looking at).
	*/
	recomputeActivePreset(myPresets) {
		const onScreen = this.previewing ? this.draft : this.values;
		const equal = this.matchingPreset(onScreen, myPresets);
		if (equal !== null) return equal;
		const { source } = this;
		if (!this.previewing || source === null) return null;
		const known = source.kind === "shipped" ? PRESET_MAP.has(source.id) : myPresets.some((preset) => preset.id === source.id);
		return known ? source : null;
	}
	/** The preset whose every theme field equals the section's, if there is one. */
	matchingPreset(section, myPresets) {
		for (const preset of PRESETS) if (this.matchesPreset(preset.config, section)) return {
			kind: "shipped",
			id: preset.id
		};
		for (const preset of myPresets) if (this.matchesPreset(preset.config, section)) return {
			kind: "my",
			id: preset.id
		};
		return null;
	}
	/** True when every theme field of the section equals the preset's. */
	matchesPreset(config, section) {
		const presetSection = themeOf(normalizeConfig(void 0, config));
		return THEME_FIELDS.every((field) => presetSection[field] === section[field]);
	}
	/**
	* Render the staged draft to the document immediately and enter preview
	* mode on the first edit — editing a control must have a visible effect
	* without hunting for the 预览 button (保存 still owns persistence, and
	* 取消预览 restores the saved theme). The draft is layered over the saved
	* section: it holds theme fields only, so the liquid-glass material and the
	* other settings survive exactly as a scope write would leave them.
	*/
	applyDraftLive() {
		this.draftConfig = configFromThemeSection(this.defaults, {
			...this.savedSection,
			...this.draft
		}, this.overlay);
		this.shown = this.draftConfig;
		if (!this.previewing) {
			this.previewing = true;
			previewBar.show();
		}
		this.onPreview(this.draftConfig);
	}
	/** Stage one field edit and render it live. */
	setField(field, value) {
		this.touched = true;
		this.draft = {
			...this.draft,
			[field]: value
		};
		this.applyDraftLive();
		this.publish();
	}
	/** Render the staged draft to the document WITHOUT saving (the scope is untouched). */
	preview() {
		if (!this.dirty()) return;
		this.source = this.matchingPreset(this.draft, this.store.getSnapshot().myPresets) ?? this.source;
		this.applyDraftLive();
		this.publish();
	}
	/**
	* Load a preset config into the draft and render it at once. Shipped
	* presets are pure color-gradient themes and ship no wallpaper — the
	* gradient IS the background, so loading one clears the wallpaper instead
	* of letting it dilute the gradient (the saved wallpaper is untouched;
	* cancelPreview restores it, and the 壁纸 field re-adds it).
	* @param config - the preset's partial config.
	* @param source - the gallery card this config comes from (null = no card: a random inspiration).
	*/
	loadPresetConfig(config, source = null) {
		const presetTheme = themeOf(configFromThemeSection(this.defaults, config, this.overlay));
		const wallpaper = typeof config.wallpaper === "string" && config.wallpaper !== "" ? config.wallpaper : "";
		this.touched = true;
		this.draft = {
			...presetTheme,
			wallpaper
		};
		this.source = source;
		this.applyDraftLive();
		this.publish();
	}
	/** Load a shipped preset into the draft and preview it immediately. */
	applyPreset(id) {
		const preset = PRESET_MAP.get(id)?.config;
		if (preset === void 0) return;
		this.loadPresetConfig(preset, {
			kind: "shipped",
			id
		});
	}
	/** Save the current draft as a user preset (name shown in the gallery). */
	async saveMyPreset(name) {
		const clean = name.trim();
		if (clean === "") return;
		const config = themeSectionToPartial(this.draft);
		const record = serializeMyPreset(clean, config);
		const current = this.scope.getSnapshot().value?.myPresets ?? {};
		const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
		const ok = await this.scope.set("myPresets", {
			...current,
			[id]: record
		});
		this.error = ok === false ? "write" : null;
		this.sync();
	}
	/** Remove one user preset. */
	async removeMyPreset(id) {
		const current = this.scope.getSnapshot().value?.myPresets ?? {};
		if (!(id in current)) return;
		const next = { ...current };
		delete next[id];
		const ok = Object.keys(next).length === 0 ? await this.scope.unset("myPresets") : await this.scope.set("myPresets", next);
		this.error = ok === false ? "write" : null;
		this.sync();
	}
	/** Load a user preset into the draft and preview it immediately. */
	applyMyPreset(id) {
		const preset = this.store.getSnapshot().myPresets.find((entry) => entry.id === id);
		if (preset === void 0) return;
		this.loadPresetConfig(preset.config, {
			kind: "my",
			id
		});
	}
	/** Load a font pairing (ui + code stacks) into the draft. */
	applyFontPreset(id) {
		const fields = resolveFontPreset(id);
		this.touched = true;
		this.draft = {
			...this.draft,
			fontFamily: fields.fontFamily,
			codeFontFamily: fields.codeFontFamily
		};
		this.applyDraftLive();
		this.publish();
	}
	/** Generate a harmonious random theme from the palette algorithm and preview it. */
	randomInspiration() {
		this.loadPresetConfig(randomInspirationConfig());
	}
	/** Reset one parameter group to the neutral (stock) defaults. */
	resetGroup(group) {
		const neutral = GROUP_NEUTRALS[group];
		let next = this.draft;
		for (const field of GROUP_FIELDS[group]) next = {
			...next,
			[field]: neutral[field]
		};
		this.touched = true;
		this.draft = next;
		this.applyDraftLive();
		this.publish();
	}
	/** Revert the document to the saved theme (leaves the staged draft for further edits). */
	cancelPreview() {
		if (!this.previewing) return;
		this.previewing = false;
		previewBar.hide();
		this.shown = this.valuesConfig;
		this.onPreview(this.valuesConfig);
		this.publish();
	}
	/** Restore every field to the loader defaults (unsets the user overrides). */
	async resetAll() {
		if (this.saving) return;
		this.saving = true;
		this.error = null;
		this.publish();
		let failed = false;
		try {
			for (const field of THEME_FIELDS) {
				const ok = await this.scope.unset(field);
				if (ok === false) {
					failed = true;
					break;
				}
			}
		} finally {
			this.saving = false;
			this.touched = false;
			if (failed) this.error = "write";
			this.sync();
		}
	}
	/** Write every changed field through the scope (live re-apply on publish). */
	async save() {
		if (!this.dirty() || this.saving) return;
		this.saving = true;
		this.error = null;
		this.publish();
		let failed = false;
		try {
			for (const field of THEME_FIELDS) {
				const next = this.draft[field];
				if (next === this.values[field]) continue;
				const ok = await this.scope.set(field, next);
				if (ok === false) {
					failed = true;
					break;
				}
			}
		} finally {
			this.saving = false;
			this.touched = false;
			if (failed) this.error = "write";
			this.sync();
		}
	}
	/** Wire the controller: subscribe the scope and expose the form actions. */
	mount() {
		const dispose = this.scope.subscribe(() => this.sync());
		return {
			dispose,
			actions: {
				setField: (field, value) => this.setField(field, value),
				applyFontPreset: (id) => this.applyFontPreset(id),
				randomInspiration: () => this.randomInspiration(),
				resetGroup: (group) => this.resetGroup(group),
				preview: () => this.preview(),
				applyPreset: (id) => this.applyPreset(id),
				saveMyPreset: (name) => {
					this.saveMyPreset(name);
				},
				removeMyPreset: (id) => {
					this.removeMyPreset(id);
				},
				applyMyPreset: (id) => this.applyMyPreset(id),
				cancelPreview: () => this.cancelPreview(),
				save: () => {
					this.save();
				},
				resetAll: () => {
					this.resetAll();
				}
			}
		};
	}
};

//#endregion
//#region src/client/preset-preview.ts
const TRUSTING = {
	color: () => true,
	image: () => true
};
/** Every surface at full opacity (the material is off). */
const NO_MATERIAL = { alphaScale: 1 };
/** A box-shadow layer that paints nothing (for the shadowless level inside a shadow list). */
const NO_SHADOW = "0 0 0 transparent";
/** The engine's own value checks; environments without CSS.supports trust every value. */
const cssSupports = typeof CSS !== "undefined" && typeof CSS.supports === "function" ? {
	color: (value) => CSS.supports("color", value),
	image: (value) => CSS.supports("background-image", value)
} : TRUSTING;
/**
* The material context a preview is painted in. While the liquid-glass
* material owns the surfaces it scales the five surface alphas by the
* remaining transparency (see alphaOf in liquid-glass.ts); a preview painted
* without that scale would show more surface than the interface does.
* @param config - the effective config the theme runs in (undefined = off).
* @returns the alpha multiplier to paint with.
*/
function previewMaterialOf(config) {
	if (config === void 0 || !config.liquidGlassEnabled) return NO_MATERIAL;
	const base = clampNumber(config.liquidGlassBase, 0, 100, 0);
	return base === 0 ? NO_MATERIAL : { alphaScale: (100 - base) / 100 };
}
const escapeUrl = (text) => text.replaceAll("\"", "\\\"");
/**
* Paint one theme. Mirrors applyConfig value-for-value: every alpha is the
* one the applier would write, the dark brand colour is the one the dark
* theme's ramp resolves to, and an invalid free-text knob degrades the same
* way the interface does (an unusable gradient paints nothing) instead of
* blanking the whole preview.
* @param config - a normalized config.
* @param options - material context, shadow scale and value checks.
* @returns the `--pv-*` custom properties for the preview stylesheets.
*/
function themePreviewVars(config, options = {}) {
	const { material = NO_MATERIAL, shadowScale = 1, supports = TRUSTING } = options;
	const percent = (value) => `${Math.round(Math.min(100, Math.max(0, value)) * material.alphaScale)}%`;
	const ink = (token, alpha) => `color-mix(in srgb, ${token} ${percent(alpha)}, transparent)`;
	const scrim = (value) => `${Math.round(Math.min(100, Math.max(0, value)))}%`;
	const accent = supports.color(config.accent) ? config.accent : "var(--dsw-alias-brand-primary)";
	const darkAccent = config.darkAccent !== "" && supports.color(config.darkAccent) ? config.darkAccent : `color-mix(in srgb, ${accent} 78%, white)`;
	const wallpaperUrl = config.wallpaper === "" ? "none" : `url("${escapeUrl(config.wallpaper)}")`;
	const wash = config.gradient === "" ? `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 33%, transparent))` : config.gradient;
	const radius = CORNER_RADIUS_PX[config.cornerRadius] ?? 10;
	const scaled = config.surfaceShadow === "inherit" ? void 0 : surfaceShadowCss(SURFACE_SHADOW_RECIPE[config.surfaceShadow], shadowScale);
	const shadow = scaled === void 0 ? "var(--dsw-shadow-lv2)" : scaled === "none" ? NO_SHADOW : scaled;
	return {
		"--pv-wallpaper": wallpaperUrl !== "none" && supports.image(wallpaperUrl) ? wallpaperUrl : "none",
		"--pv-tone": config.wallpaperTone === "inherit" ? "none" : WALLPAPER_TONE_CSS[config.wallpaperTone] ?? "none",
		"--pv-wash": supports.image(wash) ? wash : "none",
		"--pv-scrim": `light-dark(transparent, color-mix(in srgb, var(--dsu-pv-ink) ${scrim(config.darkScrim)}, transparent))`,
		"--pv-main-fill": `light-dark(${ink("var(--dsu-pv-base)", config.surfaceOpacity)}, ${ink("var(--dsu-pv-base)", config.darkSurfaceOpacity ?? config.surfaceOpacity)})`,
		"--pv-side-fill": ink("var(--dsu-pv-side)", config.sidebarOpacity),
		"--pv-chat-fill": ink("var(--dsu-pv-base)", config.chatSurfaceOpacity),
		"--pv-input-fill": ink("var(--dsu-pv-input)", config.inputOpacity),
		"--pv-accent": accent,
		"--pv-brand": `light-dark(${accent}, ${darkAccent})`,
		"--pv-radius": `${radius}px`,
		"--pv-shadow": shadow,
		"--pv-blur": `${clampNumber(config.wallpaperBlur, 0, 60, 0)}px`,
		"--pv-saturate": String(GLASS_LEVELS$1[config.glass]?.saturate ?? 1.25),
		"--pv-vignette": config.vignette ? "1" : "0",
		"--pv-scrollbar": config.scrollbarAccent ? "0.3" : "0"
	};
}
/**
* Paint a preset for the gallery: its partial config over the shipped
* defaults, in the material context the app currently runs in (clicking the
* preset keeps that material, so its thumbnail must too).
* @param preset - a preset's partial config.
* @param material - the running app's material context.
* @param shadowScale - shadow geometry multiplier for the thumbnail.
* @param supports - value checks for free-text knobs.
* @returns the `--pv-*` custom properties for the preset's thumbnail.
*/
function presetPreviewVars(preset, material, shadowScale, supports = TRUSTING) {
	return themePreviewVars(normalizeConfig(void 0, preset), {
		material,
		shadowScale,
		supports
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\appearance\AppearancePreview.module.css.mjs
const css$13 = ".AppearancePreview_mock{--pv-side-w: 22%;position:relative;height:128px;overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--pv-radius, 12px);background-color:var(--dsu-pv-canvas);background-image:var(--dsu-pv-grain),linear-gradient(var(--pv-scrim) 0 0),var(--pv-wash),var(--pv-tone),var(--pv-wallpaper),linear-gradient(var(--pv-main-fill) 0 0);background-position:0 0,0 0,0 0,0 0,center,0 0;background-size:160px 160px,auto,auto,auto,cover,auto;background-repeat:repeat,no-repeat,no-repeat,no-repeat,no-repeat,no-repeat;background-blend-mode:overlay,normal,normal,normal,normal,normal;box-shadow:var(--pv-shadow),inset 0 0 18px color-mix(in srgb,var(--dsw-static-neutral-bluish-950) calc(var(--pv-vignette, 0) * 10%),transparent)}.AppearancePreview_window{position:absolute;inset:0;display:flex;line-height:1.4;font-family:var(--dsw-font-family, system-ui, sans-serif);background:var(--pv-side-fill)}.AppearancePreview_sidebar{flex:none;width:var(--pv-side-w);padding:8px 7px;display:flex;flex-direction:column;gap:5px;border-right:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 60%,transparent);background-image:linear-gradient(var(--pv-side-fill) 0 0),linear-gradient(var(--pv-side-fill) 0 0)}.AppearancePreview_navDot{width:10px;height:10px;border-radius:50%;margin-bottom:2px;background:var(--pv-brand)}.AppearancePreview_line{height:3px;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 55%,transparent)}.AppearancePreview_navActive{height:10px;border-radius:3px;opacity:.85;background:var(--pv-brand)}.AppearancePreview_main{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:9px 0 0;background-image:linear-gradient(var(--pv-main-fill) 0 0),linear-gradient(var(--pv-main-fill) 0 0)}.AppearancePreview_topbar{display:flex;align-items:center;justify-content:space-between;gap:6px}.AppearancePreview_title{font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.AppearancePreview_badge{flex:none;padding:1px 6px;border-radius:999px;font-size:.8em;font-weight:600;background:var(--pv-brand);color:var(--dsw-alias-label-primary-foreground)}.AppearancePreview_chat{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:5px;padding:6px;border-radius:calc(var(--pv-radius, 12px) * .7);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 55%,transparent);background:var(--pv-chat-fill);-webkit-backdrop-filter:var(--pv-glass, none);backdrop-filter:var(--pv-glass, none);box-shadow:inset 0 1px color-mix(in srgb,var(--dsw-static-neutral-bluish-00) 45%,transparent),inset 0 -1px color-mix(in srgb,var(--dsw-static-neutral-bluish-950) 18%,transparent)}.AppearancePreview_bubbleLeft{width:78%;height:7px;border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 32%,transparent)}.AppearancePreview_bubbleRight{align-self:flex-end;width:55%;height:7px;border-radius:4px;border:1px solid var(--pv-brand);opacity:.85}.AppearancePreview_inputRow{display:flex;align-items:center;gap:6px}.AppearancePreview_inputField{flex:1 1 auto;height:14px;border-radius:calc(var(--pv-radius, 12px) * .45);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 60%,transparent);background:var(--pv-input-fill)}.AppearancePreview_send{flex:none;width:14px;height:14px;border-radius:50%;background:var(--pv-brand)}";
const tagId$13 = "@linrx-223/dsh-messy-ui/AppearancePreview.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$13) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$13;
	tag.textContent = css$13;
	document.head.appendChild(tag);
}
var AppearancePreview_default = {
	mock: "AppearancePreview_mock",
	window: "AppearancePreview_window",
	sidebar: "AppearancePreview_sidebar",
	navDot: "AppearancePreview_navDot",
	line: "AppearancePreview_line",
	navActive: "AppearancePreview_navActive",
	main: "AppearancePreview_main",
	topbar: "AppearancePreview_topbar",
	title: "AppearancePreview_title",
	badge: "AppearancePreview_badge",
	chat: "AppearancePreview_chat",
	bubbleLeft: "AppearancePreview_bubbleLeft",
	bubbleRight: "AppearancePreview_bubbleRight",
	inputRow: "AppearancePreview_inputRow",
	inputField: "AppearancePreview_inputField",
	send: "AppearancePreview_send"
};

//#endregion
//#region src/client/appearance/AppearancePreview.tsx
/** Shadow geometry multiplier for the mini UI (a fraction of the real window). */
const SHADOW_SCALE = .5;
/** Blur multiplier for the mini's glass: the real radius on a canvas this
* small would be sub-pixel, so it is kept legible instead of literal. */
const GLASS_BLUR_SCALE = .5;
const cleanString$1 = (value, fallback) => typeof value === "string" && value !== "" ? value : fallback;
const toNumber = (value, fallback) => typeof value === "number" ? value : fallback;
/** Mini interface mock reflecting the staged draft. */
function AppearancePreview({ config, badgeLabel }) {
	const fontFamily = cleanString$1(config.fontFamily, "");
	const codeFont = cleanString$1(config.codeFontFamily, "");
	const scale = toNumber(config.fontScale, 1);
	const px = (n) => `${Math.round(n * scale)}px`;
	const glass = config.glass === "off" ? "none" : `blur(${Math.round(config.wallpaperBlur * GLASS_BLUR_SCALE * 10) / 10}px) saturate(${GLASS_LEVELS$1[config.glass].saturate})`;
	const previewStyle = themePreviewVars(config, {
		material: previewMaterialOf(config),
		shadowScale: SHADOW_SCALE,
		supports: cssSupports
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: AppearancePreview_default.mock,
		style: {
			...previewStyle,
			["--pv-glass"]: glass,
			fontFamily: fontFamily !== "" ? fontFamily : void 0
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: AppearancePreview_default.window,
			style: { fontSize: px(10) },
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: AppearancePreview_default.sidebar,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearancePreview_default.navDot }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearancePreview_default.line }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearancePreview_default.line,
						style: { width: "70%" }
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearancePreview_default.navActive })
				]
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: AppearancePreview_default.main,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearancePreview_default.topbar,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: AppearancePreview_default.title,
							style: { fontFamily: codeFont !== "" ? codeFont : void 0 },
							children: "ui-custom"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: AppearancePreview_default.badge,
							children: badgeLabel
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearancePreview_default.chat,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: AppearancePreview_default.bubbleLeft }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: AppearancePreview_default.bubbleRight }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: AppearancePreview_default.bubbleLeft,
								style: { width: "62%" }
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearancePreview_default.inputRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearancePreview_default.inputField }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearancePreview_default.send })]
					})
				]
			})]
		})
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\appearance\AppearanceSection.module.css.mjs
const css$12 = ".AppearanceSection_section{display:flex;flex-direction:column;gap:var(--dsu-space-3, 12px)}.AppearanceSection_heading{margin:0;font-size:16px;line-height:24px;font-weight:600}.AppearanceSection_intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.AppearanceSection_preference{padding:12px 14px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent)}.AppearanceSection_card{display:flex;flex-direction:column;gap:var(--dsu-space-3, 12px);padding:var(--dsu-space-3, 12px);border-radius:var(--dsu-radius, 12px);border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent)}.AppearanceSection_row{display:grid;grid-template-columns:var(--dsu-label-col, 140px) minmax(0,1fr);gap:var(--dsu-space-2, 8px);align-items:center}.AppearanceSection_groupHeader{display:flex;align-items:center;justify-content:space-between;gap:10px}.AppearanceSection_groupReset{flex:none;height:24px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:none;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:22px;white-space:nowrap;cursor:pointer;transition:border-color .12s ease,color .12s ease}.AppearanceSection_groupReset:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}.AppearanceSection_groupReset:disabled{cursor:default;opacity:.5}.AppearanceSection_inspire{flex:none;height:24px;padding:0 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary);font-size:11px;line-height:22px;white-space:nowrap;cursor:pointer;transition:background .12s ease}.AppearanceSection_inspire:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent)}.AppearanceSection_inspire:disabled{cursor:default;opacity:.5}.AppearanceSection_label{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}.AppearanceSection_hint{grid-column:2;margin:-4px 0 0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}.AppearanceSection_slider{display:flex;align-items:center;gap:10px}.AppearanceSection_text{box-sizing:border-box;height:var(--dsu-control-h, 32px);padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);font-size:var(--dsu-font-md, 13px);line-height:30px;font-family:var(--dsw-font-family, system-ui, sans-serif)}.AppearanceSection_select{box-sizing:border-box;width:100%;display:inline-flex;align-items:center;gap:10px;height:var(--dsu-control-h, 32px);padding:0 10px 0 12px;border:1px solid var(--select-border, var(--dsw-alias-border-l2));border-radius:var(--select-radius, var(--dsu-control-radius, 6px));background:var(--select-bg, var(--dsw-specific-input-major));box-shadow:var(--select-shadow, none);color:var(--dsw-alias-label-primary);font:inherit;font-size:var(--dsu-font-md, 13px);line-height:20px;text-align:left;cursor:pointer;transition:background .16s ease,border-color .16s ease,box-shadow .16s ease}.AppearanceSection_select:hover:not(:disabled){--select-bg: var(--dsw-alias-interactive-bg-hover)}.AppearanceSection_select:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}.AppearanceSection_selectLabel{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.AppearanceSection_selectChevron{flex:none;color:var(--dsw-alias-label-tertiary);transition:transform .16s ease}.AppearanceSection_selectOpen .AppearanceSection_selectChevron{transform:rotate(180deg)}.AppearanceSection_selectAnchor{width:100%;min-width:0}html[data-dsu-lg=\"1\"] .AppearanceSection_select{--select-bg: color-mix(in srgb, var(--dsu-lg-surface, var(--dsw-static-neutral-bluish-00)) calc(var(--dsu-lg-fill, .1) * 190%), transparent);--select-border: color-mix(in srgb, var(--dsu-lg-rim-color, var(--dsw-static-neutral-bluish-00)) calc(var(--dsu-lg-rim-a, .6) * 34%), transparent);--select-radius: calc(var(--dsu-lg-radius, 24px) * .5);--select-shadow: inset 0 1px 0 color-mix(in srgb, var(--dsu-lg-rim-color, var(--dsw-static-neutral-bluish-00)) calc(var(--dsu-lg-rim-a, .6) * 55%), transparent), inset 0 -1px 0 color-mix(in srgb, var(--dsu-lg-edge, var(--dsw-static-neutral-bluish-950)) 16%, transparent), 0 2px 10px color-mix(in srgb, var(--dsu-lg-depth, var(--dsw-static-neutral-bluish-950)) 14%, transparent)}html[data-dsu-lg=\"1\"] .AppearanceSection_select:hover:not(:disabled),html[data-dsu-lg=\"1\"] .AppearanceSection_select.AppearanceSection_selectOpen{--select-bg: color-mix(in srgb, var(--dsu-lg-surface, var(--dsw-static-neutral-bluish-00)) calc(var(--dsu-lg-fill, .1) * 260%), transparent);--select-border: color-mix(in srgb, var(--dsu-lg-rim-color, var(--dsw-static-neutral-bluish-00)) calc(var(--dsu-lg-rim-a, .6) * 55%), transparent)}.AppearanceSection_color{box-sizing:border-box;width:40px;height:var(--dsu-control-h, 32px);padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:none;cursor:pointer}.AppearanceSection_color::-webkit-color-swatch-wrapper{padding:0}.AppearanceSection_color::-webkit-color-swatch{border:none}.AppearanceSection_range{flex:1 1 auto;min-width:0;height:16px;-webkit-appearance:none;appearance:none;background:transparent;cursor:pointer}.AppearanceSection_range::-webkit-slider-runnable-track{height:4px;border-radius:999px;background:linear-gradient(to right,var(--dsw-alias-brand-primary) var(--fill, 0%),var(--dsw-static-neutral-bluish-300) var(--fill, 0%));box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1)}.AppearanceSection_range::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:var(--dsw-alias-brand-primary);border:2px solid var(--dsw-static-neutral-bluish-00);box-shadow:var(--dsw-shadow-lv1);transition:transform .12s ease,box-shadow .12s ease}.AppearanceSection_range:hover::-webkit-slider-thumb,.AppearanceSection_range:focus-visible::-webkit-slider-thumb{transform:scale(1.18);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent),var(--dsw-shadow-lv2)}.AppearanceSection_range::-moz-range-track{height:4px;border-radius:999px;background:var(--dsw-static-neutral-bluish-300)}.AppearanceSection_range::-moz-range-progress{height:4px;border-radius:999px;background:var(--dsw-alias-brand-primary)}.AppearanceSection_range::-moz-range-thumb{width:12px;height:12px;border:2px solid var(--dsw-static-neutral-bluish-00);border-radius:50%;background:var(--dsw-alias-brand-primary);box-shadow:var(--dsw-shadow-lv1)}body[data-ds-dark-theme] .AppearanceSection_range::-webkit-slider-runnable-track{background:linear-gradient(to right,var(--dsw-alias-brand-primary) var(--fill, 0%),color-mix(in srgb,var(--dsw-static-neutral-bluish-00) 24%,transparent) var(--fill, 0%));box-shadow:none}body[data-ds-dark-theme] .AppearanceSection_range::-moz-range-track{background:color-mix(in srgb,var(--dsw-static-neutral-bluish-00) 24%,transparent)}body[data-ds-dark-theme] .AppearanceSection_range::-webkit-slider-thumb,body[data-ds-dark-theme] .AppearanceSection_range::-moz-range-thumb{border-color:color-mix(in srgb,var(--dsw-static-neutral-bluish-00) 90%,transparent);box-shadow:0 0 6px color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,transparent),var(--dsw-shadow-lv1)}.AppearanceSection_rangeValue{flex:none;width:44px;text-align:right;font-size:12px;color:var(--dsw-alias-label-secondary)}.AppearanceSection_check{display:flex;align-items:center;gap:8px}.AppearanceSection_checkbox{accent-color:var(--dsw-alias-brand-primary)}.AppearanceSection_footer{display:flex;align-items:center;justify-content:flex-end;gap:12px}.AppearanceSection_dirty{font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary)}.AppearanceSection_save{height:30px;padding:0 14px;border:none;border-radius:6px;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-size:13px;line-height:30px;white-space:nowrap;flex:none;cursor:pointer}.AppearanceSection_save:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}.AppearanceSection_save:disabled{cursor:default;opacity:.5}.AppearanceSection_reset{height:28px;padding:0 10px;border:none;border-radius:6px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:28px;white-space:nowrap;flex:none;cursor:pointer}.AppearanceSection_reset:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.AppearanceSection_reset:disabled{cursor:default;opacity:.5}.AppearanceSection_cardTitle{margin:0 0 2px;font-size:14px;line-height:22px;font-weight:600;color:var(--dsw-alias-label-primary)}.AppearanceSection_presetGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));grid-auto-rows:1fr;gap:10px;margin-top:10px}.AppearanceSection_presetItem{position:relative;display:flex;min-width:0}.AppearanceSection_presetItem .AppearanceSection_presetCard{flex:1 1 auto}.AppearanceSection_presetCard{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:0 0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-radius, 10px);background:color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);cursor:pointer;overflow:hidden;text-align:left;transition:transform .12s ease,border-color .12s ease,box-shadow .12s ease}.AppearanceSection_presetCard:hover:not(:disabled){transform:translateY(-2px);border-color:var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));box-shadow:var(--dsw-shadow-lv2)}.AppearanceSection_presetCardActive,.AppearanceSection_presetCardActive:hover:not(:disabled){transform:none;border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary),0 6px 18px color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent)}.AppearanceSection_presetCard:hover:not(:disabled) .AppearanceSection_presetPreview{filter:saturate(1.05) brightness(1.02)}.AppearanceSection_presetCardActive .AppearanceSection_presetPreview{filter:saturate(1.06) contrast(1.02)}.AppearanceSection_presetBadge{position:absolute;top:6px;left:6px;padding:1px 8px;border-radius:999px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);font-size:10px;line-height:16px;font-weight:600;pointer-events:none;z-index:1}.AppearanceSection_presetCard:disabled{cursor:default;opacity:.6}.AppearanceSection_presetPreview{--pv-side-w: 22%;position:relative;display:block;height:64px;flex:none;overflow:hidden;background-color:var(--dsu-pv-canvas);background-image:linear-gradient(var(--pv-side-fill) 0 0),linear-gradient(var(--pv-scrim) 0 0),var(--dsu-pv-noise),var(--pv-wash),var(--pv-tone),var(--pv-wallpaper),linear-gradient(var(--pv-main-fill) 0 0);background-position:0 0,0 0,0 0,0 0,0 0,center,0 0;background-size:auto,auto,96px 96px,auto,auto,cover,auto;background-repeat:no-repeat,no-repeat,repeat,no-repeat,no-repeat,no-repeat,no-repeat;background-blend-mode:normal,normal,overlay,normal,normal,normal,normal;box-shadow:inset 0 0 10px color-mix(in srgb,var(--dsw-static-neutral-bluish-950) calc(var(--pv-vignette, 0) * 10%),transparent);transition:filter .12s ease}.AppearanceSection_presetWindow{position:absolute;inset:9px 11px;display:flex;overflow:hidden;border-radius:calc(var(--pv-radius, 10px) * .8);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l3, var(--dsw-alias-border-l2)) 60%,transparent);box-shadow:var(--pv-shadow),inset 0 1px color-mix(in srgb,var(--dsw-static-neutral-bluish-00) 30%,transparent);background-image:linear-gradient(to right,var(--pv-side-fill) 0 var(--pv-side-w),transparent 0),linear-gradient(to right,var(--pv-side-fill) 0 var(--pv-side-w),transparent 0),linear-gradient(to right,transparent 0 var(--pv-side-w),var(--pv-main-fill) 0),linear-gradient(to right,transparent 0 var(--pv-side-w),var(--pv-main-fill) 0)}.AppearanceSection_presetSide{flex:none;width:var(--pv-side-w);box-sizing:border-box;display:flex;flex-direction:column;gap:4px;padding:7px 5px}.AppearanceSection_presetNavLine,.AppearanceSection_presetText{display:block;height:3px;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 45%,transparent)}.AppearanceSection_presetNavActive{display:block;height:6px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-label-tertiary) 32%,transparent)}.AppearanceSection_presetMain{position:relative;flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px;padding:8px 9px 6px}.AppearanceSection_presetTextShort{width:64%}.AppearanceSection_presetComposer{display:flex;align-items:center;justify-content:flex-end;height:12px;margin-top:auto;padding:0 3px;box-sizing:border-box;border-radius:6px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 70%,transparent);background:var(--pv-input-fill)}.AppearanceSection_presetSend{width:7px;height:7px;border-radius:50%;background:var(--pv-brand)}.AppearanceSection_presetThumb{position:absolute;top:18%;right:2px;width:2px;height:36%;border-radius:1px;background:var(--pv-accent);opacity:var(--pv-scrollbar, 0)}.AppearanceSection_presetHeading{display:flex;align-items:center;gap:6px;min-width:0;padding:1px 10px 0}.AppearanceSection_presetName{min-width:0;font-size:12px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.AppearanceSection_presetGlass{flex:none;padding:0 6px;border-radius:var(--dsu-pill-radius, 999px);font-size:10px;line-height:15px;color:var(--pv-brand);background:color-mix(in srgb,var(--pv-brand) 12%,transparent)}.AppearanceSection_presetDesc{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;min-height:32px;padding:0 10px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}.AppearanceSection_presetSaveRow{display:flex;align-items:center;gap:8px;margin-top:12px}.AppearanceSection_presetNameInput{box-sizing:border-box;flex:1 1 auto;min-width:0;height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);font-size:12px;line-height:28px}.AppearanceSection_presetSave{flex:none;height:28px;padding:0 12px;border:none;border-radius:6px;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-size:12px;line-height:28px;white-space:nowrap;cursor:pointer}.AppearanceSection_presetSave:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}.AppearanceSection_presetSave:disabled{cursor:default;opacity:.5}.AppearanceSection_presetRemove{position:absolute;top:6px;right:6px;width:20px;height:20px;padding:0;border:none;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-bg-overlay) 85%,transparent);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:20px;cursor:pointer;opacity:0;transition:opacity .12s ease}.AppearanceSection_presetItem:hover .AppearanceSection_presetRemove,.AppearanceSection_presetItem:focus-within .AppearanceSection_presetRemove{opacity:1}.AppearanceSection_presetRemove:disabled{cursor:default;opacity:0}.AppearanceSection_presetRemove:hover{color:var(--dsw-alias-label-primary)}.AppearanceSection_swatches{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.AppearanceSection_swatch{width:24px;height:24px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:50%;cursor:pointer;transition:transform .12s ease,box-shadow .12s ease}.AppearanceSection_swatch:hover:not(:disabled){transform:scale(1.15);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,transparent)}.AppearanceSection_swatch:disabled{cursor:default;opacity:.6}.AppearanceSection_previewing{font-size:12px;line-height:18px;color:var(--dsw-alias-state-success-primary)}.AppearanceSection_preview{box-sizing:border-box;height:30px;padding:0 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:none;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:28px;white-space:nowrap;flex:none;cursor:pointer}.AppearanceSection_preview:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.AppearanceSection_preview:disabled{cursor:default;opacity:.5}.AppearanceSection_cancel{height:30px;padding:0 14px;border:1px solid var(--dsw-alias-state-warn-primary);border-radius:6px;background:none;color:var(--dsw-alias-state-warn-primary);font-size:13px;line-height:28px;white-space:nowrap;flex:none;cursor:pointer}.AppearanceSection_cancel:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent)}.AppearanceSection_cancel:disabled{cursor:default;opacity:.5}.AppearanceSection_writeError{margin:0;padding:8px 10px;border-radius:var(--dsu-control-radius, 6px);border:1px solid var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary)}.AppearanceSection_skeleton{display:flex;flex-direction:column;gap:10px;padding:12px 0}.AppearanceSection_skeletonRow{height:32px;border-radius:var(--dsu-radius, 8px);background:linear-gradient(90deg,var(--dsw-alias-bg-module-platform) 25%,color-mix(in srgb,var(--dsw-alias-bg-module-platform) 60%,var(--dsw-alias-bg-base)) 50%,var(--dsw-alias-bg-module-platform) 75%);background-size:200% 100%;animation:AppearanceSection_dsuSkeleton 1.4s ease-in-out infinite}@keyframes AppearanceSection_dsuSkeleton{0%{background-position:200% 0}to{background-position:-200% 0}}@media(prefers-reduced-motion:reduce){.AppearanceSection_skeletonRow{animation:none}}@media(max-width:560px){.AppearanceSection_row{grid-template-columns:minmax(0,1fr)}.AppearanceSection_hint{grid-column:1;margin-top:0}.AppearanceSection_presetGrid{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}}";
const tagId$12 = "@linrx-223/dsh-messy-ui/AppearanceSection.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$12) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$12;
	tag.textContent = css$12;
	document.head.appendChild(tag);
}
var AppearanceSection_default = {
	section: "AppearanceSection_section",
	heading: "AppearanceSection_heading",
	intro: "AppearanceSection_intro",
	preference: "AppearanceSection_preference",
	card: "AppearanceSection_card",
	row: "AppearanceSection_row",
	groupHeader: "AppearanceSection_groupHeader",
	groupReset: "AppearanceSection_groupReset",
	inspire: "AppearanceSection_inspire",
	label: "AppearanceSection_label",
	hint: "AppearanceSection_hint",
	slider: "AppearanceSection_slider",
	text: "AppearanceSection_text",
	select: "AppearanceSection_select",
	selectLabel: "AppearanceSection_selectLabel",
	selectChevron: "AppearanceSection_selectChevron",
	selectOpen: "AppearanceSection_selectOpen",
	selectAnchor: "AppearanceSection_selectAnchor",
	color: "AppearanceSection_color",
	range: "AppearanceSection_range",
	rangeValue: "AppearanceSection_rangeValue",
	check: "AppearanceSection_check",
	checkbox: "AppearanceSection_checkbox",
	footer: "AppearanceSection_footer",
	dirty: "AppearanceSection_dirty",
	save: "AppearanceSection_save",
	reset: "AppearanceSection_reset",
	cardTitle: "AppearanceSection_cardTitle",
	presetGrid: "AppearanceSection_presetGrid",
	presetItem: "AppearanceSection_presetItem",
	presetCard: "AppearanceSection_presetCard",
	presetCardActive: "AppearanceSection_presetCardActive",
	presetPreview: "AppearanceSection_presetPreview",
	presetBadge: "AppearanceSection_presetBadge",
	presetWindow: "AppearanceSection_presetWindow",
	presetSide: "AppearanceSection_presetSide",
	presetNavLine: "AppearanceSection_presetNavLine",
	presetText: "AppearanceSection_presetText",
	presetNavActive: "AppearanceSection_presetNavActive",
	presetMain: "AppearanceSection_presetMain",
	presetTextShort: "AppearanceSection_presetTextShort",
	presetComposer: "AppearanceSection_presetComposer",
	presetSend: "AppearanceSection_presetSend",
	presetThumb: "AppearanceSection_presetThumb",
	presetHeading: "AppearanceSection_presetHeading",
	presetName: "AppearanceSection_presetName",
	presetGlass: "AppearanceSection_presetGlass",
	presetDesc: "AppearanceSection_presetDesc",
	presetSaveRow: "AppearanceSection_presetSaveRow",
	presetNameInput: "AppearanceSection_presetNameInput",
	presetSave: "AppearanceSection_presetSave",
	presetRemove: "AppearanceSection_presetRemove",
	swatches: "AppearanceSection_swatches",
	swatch: "AppearanceSection_swatch",
	previewing: "AppearanceSection_previewing",
	preview: "AppearanceSection_preview",
	cancel: "AppearanceSection_cancel",
	writeError: "AppearanceSection_writeError",
	skeleton: "AppearanceSection_skeleton",
	skeletonRow: "AppearanceSection_skeletonRow",
	dsuSkeleton: "AppearanceSection_dsuSkeleton"
};

//#endregion
//#region src/client/appearance/AppearanceSelect.tsx
/**
* Render one selector: a glass trigger + the portaled host menu.
* @param props - field id, current value, options and the selection callback.
* @returns the trigger wired to its dropdown.
*/
function AppearanceSelect({ id, value, options, disabled = false, onSelect }) {
	const [open, setOpen] = (0, react.useState)(false);
	const selected = options.find((option) => option.id === value);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
		open,
		onClose: () => {
			setOpen(false);
		},
		items: options,
		selectedId: value,
		align: "start",
		portal: true,
		className: AppearanceSection_default.selectAnchor,
		onSelect: (next) => {
			setOpen(false);
			if (next !== value) onSelect(next);
		},
		anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
			type: "button",
			id,
			className: open ? `${AppearanceSection_default.select} ${AppearanceSection_default.selectOpen}` : AppearanceSection_default.select,
			"aria-haspopup": "menu",
			"aria-expanded": open,
			disabled,
			onClick: () => {
				setOpen((current) => !current);
			},
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: AppearanceSection_default.selectLabel,
				children: selected?.label ?? ""
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: AppearanceSection_default.selectChevron })]
		})
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\appearance\LiquidGlassPanel.module.css.mjs
const css$11 = ".LiquidGlassPanel_lgSection{display:flex;flex-direction:column;gap:var(--dsu-space-3, 12px);padding:var(--dsu-space-3, 12px);border-radius:var(--dsu-radius, 12px);border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent)}.LiquidGlassPanel_heading{margin:0;font-size:16px;line-height:24px;font-weight:600}.LiquidGlassPanel_intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.LiquidGlassPanel_row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0}.LiquidGlassPanel_rowDivider{border-top:1px solid var(--dsw-alias-border-l2)}.LiquidGlassPanel_rowDisabled{opacity:.5}.LiquidGlassPanel_rowText{min-width:0}.LiquidGlassPanel_title{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}.LiquidGlassPanel_desc{margin-top:2px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.LiquidGlassPanel_switch{flex:none;display:inline-flex;align-items:center}.LiquidGlassPanel_checkbox{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}.LiquidGlassPanel_presets{display:inline-flex;gap:6px;flex:none}.LiquidGlassPanel_preset{display:inline-flex;align-items:center;gap:6px;height:var(--dsu-control-h, 32px);padding:0 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-pill-radius, 999px);background:transparent;font:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary);cursor:pointer;transition:background-color .16s ease,border-color .16s ease,color .16s ease}.LiquidGlassPanel_preset:hover:not(:disabled){border-color:var(--dsw-alias-border-l3);background:var(--dsw-alias-interactive-bg-hover)}.LiquidGlassPanel_preset:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}.LiquidGlassPanel_selector{display:inline-flex;align-items:center;gap:12px;height:var(--dsu-control-h, 32px);padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);font:inherit;font-size:var(--dsu-font-md, 13px);line-height:20px;color:var(--dsw-alias-label-primary);cursor:pointer}.LiquidGlassPanel_selector:hover:not(:disabled){border-color:var(--dsw-alias-border-l3);background:var(--dsw-alias-interactive-bg-hover)}.LiquidGlassPanel_lgGroup{padding:10px 0;border-top:1px solid var(--dsw-alias-border-l2)}.LiquidGlassPanel_lgGroupTitle{margin-bottom:2px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}.LiquidGlassPanel_lgSliderRow{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:9px 0}.LiquidGlassPanel_lgControl{flex:0 1 auto;min-width:0;display:inline-flex;align-items:center;gap:8px}.LiquidGlassPanel_lgRange{width:min(170px,40%);min-width:96px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}.LiquidGlassPanel_lgRange:disabled{cursor:default}.LiquidGlassPanel_lgValue{min-width:3ch;text-align:right;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}.LiquidGlassPanel_lgUnit{min-width:2ch;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}.LiquidGlassPanel_lgChips{display:flex;flex-wrap:wrap;gap:8px;max-width:420px}.LiquidGlassPanel_lgChip{height:28px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-pill-radius, 999px);background:transparent;font:inherit;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary);cursor:pointer;transition:border-color .16s ease,background-color .16s ease}.LiquidGlassPanel_lgChip:hover:not(:disabled){border-color:var(--dsw-alias-border-l3)}.LiquidGlassPanel_lgChip:disabled{cursor:default}.LiquidGlassPanel_lgChipOn{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent)}.LiquidGlassPanel_lgDim{opacity:.5;pointer-events:none}.LiquidGlassPanel_lgSwatch{flex:none;width:18px;height:18px;border-radius:6px;border:1px solid color-mix(in srgb,var(--dsu-lg-edge, var(--dsw-alias-border-l3)) 55%,transparent)}.LiquidGlassPanel_lgSwatch[data-preset=clear]{background:color-mix(in srgb,var(--dsu-lg-edge, var(--dsw-alias-border-l3)) 30%,transparent)}.LiquidGlassPanel_lgSwatch[data-preset=frosted]{background:color-mix(in srgb,var(--dsu-lg-edge, var(--dsw-alias-border-l3)) 50%,transparent)}.LiquidGlassPanel_lgSwatch[data-preset=thick]{background:color-mix(in srgb,var(--dsu-lg-edge, var(--dsw-alias-border-l3)) 70%,transparent)}.LiquidGlassPanel_lgError{margin:0;padding:8px 10px;border-radius:var(--dsu-control-radius, 6px);border:1px solid var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary)}.LiquidGlassPanel_lgNote{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}@media(max-width:560px){.LiquidGlassPanel_row,.LiquidGlassPanel_lgSliderRow{flex-wrap:wrap}.LiquidGlassPanel_lgControl{width:100%}.LiquidGlassPanel_lgRange{flex:1 1 auto;width:auto}.LiquidGlassPanel_presets{flex-wrap:wrap}}";
const tagId$11 = "@linrx-223/dsh-messy-ui/LiquidGlassPanel.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$11) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$11;
	tag.textContent = css$11;
	document.head.appendChild(tag);
}
var LiquidGlassPanel_default = {
	lgSection: "LiquidGlassPanel_lgSection",
	heading: "LiquidGlassPanel_heading",
	intro: "LiquidGlassPanel_intro",
	row: "LiquidGlassPanel_row",
	rowDivider: "LiquidGlassPanel_rowDivider",
	rowDisabled: "LiquidGlassPanel_rowDisabled",
	rowText: "LiquidGlassPanel_rowText",
	title: "LiquidGlassPanel_title",
	desc: "LiquidGlassPanel_desc",
	switch: "LiquidGlassPanel_switch",
	checkbox: "LiquidGlassPanel_checkbox",
	presets: "LiquidGlassPanel_presets",
	preset: "LiquidGlassPanel_preset",
	selector: "LiquidGlassPanel_selector",
	lgGroup: "LiquidGlassPanel_lgGroup",
	lgGroupTitle: "LiquidGlassPanel_lgGroupTitle",
	lgSliderRow: "LiquidGlassPanel_lgSliderRow",
	lgControl: "LiquidGlassPanel_lgControl",
	lgRange: "LiquidGlassPanel_lgRange",
	lgValue: "LiquidGlassPanel_lgValue",
	lgUnit: "LiquidGlassPanel_lgUnit",
	lgChips: "LiquidGlassPanel_lgChips",
	lgChip: "LiquidGlassPanel_lgChip",
	lgChipOn: "LiquidGlassPanel_lgChipOn",
	lgDim: "LiquidGlassPanel_lgDim",
	lgSwatch: "LiquidGlassPanel_lgSwatch",
	lgError: "LiquidGlassPanel_lgError",
	lgNote: "LiquidGlassPanel_lgNote"
};

//#endregion
//#region src/client/appearance/LiquidGlassPanel.tsx
/** Slider rows, in display order. */
const LG_SLIDERS = [
	{
		field: "liquidGlassBase",
		min: 0,
		max: 100,
		step: 1,
		unit: "%",
		title: "lgBaseTitle",
		desc: "lgBaseDesc"
	},
	{
		field: "liquidGlassFill",
		min: 0,
		max: 60,
		step: 1,
		unit: "%",
		title: "lgFillTitle",
		desc: "lgFillDesc"
	},
	{
		field: "liquidGlassBlur",
		min: 0,
		max: 60,
		step: 1,
		unit: "px",
		title: "lgBlurTitle",
		desc: "lgBlurDesc"
	},
	{
		field: "liquidGlassSaturate",
		min: 100,
		max: 300,
		step: 5,
		unit: "%",
		title: "lgSatTitle",
		desc: "lgSatDesc"
	},
	{
		field: "liquidGlassBrightness",
		min: 80,
		max: 140,
		step: 1,
		unit: "%",
		title: "lgBrightTitle",
		desc: "lgBrightDesc"
	},
	{
		field: "liquidGlassRefractionHeight",
		min: 0,
		max: 48,
		step: 1,
		unit: "px",
		title: "lgRhTitle",
		desc: "lgRhDesc"
	},
	{
		field: "liquidGlassRefractionAmount",
		min: 0,
		max: 40,
		step: 1,
		unit: "px",
		title: "lgRaTitle",
		desc: "lgRaDesc"
	},
	{
		field: "liquidGlassDispersion",
		min: 0,
		max: 10,
		step: 1,
		unit: "",
		title: "lgDispTitle",
		desc: "lgDispDesc"
	},
	{
		field: "liquidGlassRim",
		min: 0,
		max: 100,
		step: 1,
		unit: "%",
		title: "lgRimTitle",
		desc: "lgRimDesc"
	},
	{
		field: "liquidGlassSheen",
		min: 0,
		max: 100,
		step: 1,
		unit: "%",
		title: "lgSheenTitle",
		desc: "lgSheenDesc"
	},
	{
		field: "liquidGlassSheenSpeed",
		min: 4,
		max: 30,
		step: 1,
		unit: "s",
		title: "lgSpeedTitle",
		desc: "lgSpeedDesc"
	},
	{
		field: "liquidGlassRadius",
		min: 8,
		max: 40,
		step: 1,
		unit: "px",
		title: "lgRadiusTitle",
		desc: "lgRadiusDesc"
	},
	{
		field: "liquidGlassShadow",
		min: 0,
		max: 100,
		step: 1,
		unit: "%",
		title: "lgShadowTitle",
		desc: "lgShadowDesc"
	}
];
/** Three display groups: material / edge / light (13 knobs no longer read as a debug table). */
const LG_GROUPS = [
	{
		key: "material",
		title: "lgGroupMaterial",
		fields: [
			"liquidGlassBase",
			"liquidGlassFill",
			"liquidGlassBlur",
			"liquidGlassSaturate",
			"liquidGlassBrightness"
		]
	},
	{
		key: "edge",
		title: "lgGroupEdge",
		fields: [
			"liquidGlassRefractionHeight",
			"liquidGlassRefractionAmount",
			"liquidGlassDispersion",
			"liquidGlassRadius"
		]
	},
	{
		key: "light",
		title: "lgGroupLight",
		fields: [
			"liquidGlassRim",
			"liquidGlassSheen",
			"liquidGlassSheenSpeed",
			"liquidGlassShadow"
		]
	}
];
const SLIDER_BY_FIELD = new Map(LG_SLIDERS.map((slider) => [slider.field, slider]));
/** Preset label / description locale keys. */
const LG_PRESET_META = {
	clear: {
		label: "lgPresetClear",
		desc: "lgPresetClearDesc"
	},
	frosted: {
		label: "lgPresetFrosted",
		desc: "lgPresetFrostedDesc"
	},
	thick: {
		label: "lgPresetThick",
		desc: "lgPresetThickDesc"
	}
};
/** Render the liquid-glass settings block. */
function LiquidGlassPanel({ liquid, setLiquid, previewLiquid, resetLiquid, applyLiquidPreset, t }) {
	const [draft, setDraft] = (0, react.useState)({});
	const [failed, setFailed] = (0, react.useState)(false);
	const draftRef = (0, react.useRef)(draft);
	draftRef.current = draft;
	const timers = (0, react.useRef)({});
	/** Persist through the injected action and surface a rejected write. */
	const persist = (field, next) => {
		Promise.resolve(setLiquid(field, next)).then((ok) => {
			if (ok !== false) return;
			setFailed(true);
		}).catch(() => setFailed(true));
	};
	const runBulk = (task) => {
		Promise.resolve(task).then((ok) => {
			if (ok === false) setFailed(true);
		}).catch(() => setFailed(true));
	};
	/** Drop every pending debounce + staged override (reset / preset bundle). */
	const clearPending = () => {
		for (const timer of Object.values(timers.current)) window.clearTimeout(timer);
		timers.current = {};
		setDraft({});
	};
	(0, react.useEffect)(() => () => {
		const pending = { ...timers.current };
		timers.current = {};
		for (const [field, timer] of Object.entries(pending)) {
			window.clearTimeout(timer);
			const next = draftRef.current[field];
			if (next !== void 0) Promise.resolve(setLiquid(field, next)).catch(() => {});
		}
	}, []);
	(0, react.useEffect)(() => {
		setDraft((current) => {
			let changed = false;
			const next = { ...current };
			for (const field of Object.keys(current)) {
				const external = liquid?.[field];
				if (external === current[field] && !(field in timers.current)) {
					delete next[field];
					changed = true;
				}
			}
			return changed ? next : current;
		});
	}, [liquid]);
	const value = (field, fallback) => {
		if (field in draft) return draft[field];
		const current = liquid?.[field];
		return current === void 0 || current === null ? fallback : current;
	};
	const push = (field, next, immediate = false) => {
		setDraft((current) => {
			return {
				...current,
				[field]: next
			};
		});
		previewLiquid(field, next);
		const pending = timers.current[field];
		if (pending !== void 0) window.clearTimeout(pending);
		timers.current[field] = window.setTimeout(() => {
			delete timers.current[field];
			persist(field, next);
		}, immediate ? 0 : 240);
	};
	const enabled = value("liquidGlassEnabled", false) === true;
	const row = (className, title, desc, control, key) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: LiquidGlassPanel_default.rowText,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: LiquidGlassPanel_default.title,
				children: t(title)
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: LiquidGlassPanel_default.desc,
				children: t(desc)
			})]
		}), control]
	}, key);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: LiquidGlassPanel_default.lgSection,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
				className: LiquidGlassPanel_default.heading,
				children: t("lgTitle")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: LiquidGlassPanel_default.intro,
				children: t("lgIntro")
			}),
			failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: LiquidGlassPanel_default.lgError,
				role: "alert",
				children: t("lgSaveFailed")
			}) : null,
			row(`${LiquidGlassPanel_default.row} ${LiquidGlassPanel_default.rowDivider}`, "lgToggleTitle", "lgToggleDesc", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
				className: LiquidGlassPanel_default.switch,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					type: "checkbox",
					className: LiquidGlassPanel_default.checkbox,
					"aria-label": t("lgToggleTitle"),
					checked: enabled,
					onChange: (event) => push("liquidGlassEnabled", event.target.checked, true)
				})
			})),
			row(`${LiquidGlassPanel_default.row} ${LiquidGlassPanel_default.rowDivider} ${enabled ? "" : LiquidGlassPanel_default.rowDisabled}`, "lgPresetTitle", "lgPresetDesc", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: LiquidGlassPanel_default.presets,
				role: "group",
				"aria-label": t("lgPresetTitle"),
				children: LG_PRESETS.map((preset) => {
					const meta = LG_PRESET_META[preset.id];
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: LiquidGlassPanel_default.preset,
						disabled: !enabled,
						title: t(meta.desc),
						onClick: () => {
							clearPending();
							runBulk(applyLiquidPreset(preset.id));
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: LiquidGlassPanel_default.lgSwatch,
							"data-preset": preset.id,
							"aria-hidden": true
						}), t(meta.label)]
					}, preset.id);
				})
			})),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: enabled ? "" : LiquidGlassPanel_default.lgDim,
				children: [
					LG_GROUPS.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: LiquidGlassPanel_default.lgGroup,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: LiquidGlassPanel_default.lgGroupTitle,
								children: t(group.title)
							}),
							group.fields.map((field) => {
								const slider = SLIDER_BY_FIELD.get(field);
								if (slider === void 0) return null;
								const current = Number(value(slider.field, LG_NUMBERS[slider.field][2]));
								return row(LiquidGlassPanel_default.lgSliderRow, slider.title, slider.desc, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: LiquidGlassPanel_default.lgControl,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "range",
											className: LiquidGlassPanel_default.lgRange,
											min: slider.min,
											max: slider.max,
											step: slider.step,
											disabled: !enabled,
											"aria-label": t(slider.title),
											value: current,
											onChange: (event) => push(slider.field, Number(event.target.value))
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LiquidGlassPanel_default.lgValue,
											children: current
										}),
										slider.unit !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: LiquidGlassPanel_default.lgUnit,
											children: slider.unit
										}) : null
									]
								}), slider.field);
							}),
							group.key === "light" ? row(LiquidGlassPanel_default.lgSliderRow, "lgDepthTitle", "lgDepthDesc", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: LiquidGlassPanel_default.switch,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									className: LiquidGlassPanel_default.checkbox,
									disabled: !enabled,
									"aria-label": t("lgDepthTitle"),
									checked: value("liquidGlassDepth", true) !== false,
									onChange: (event) => push("liquidGlassDepth", event.target.checked, true)
								})
							}), "depth") : null
						]
					}, group.key)),
					row(LiquidGlassPanel_default.lgSliderRow, "lgSurfacesTitle", "lgSurfacesDesc", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: LiquidGlassPanel_default.lgChips,
						role: "group",
						"aria-label": t("lgSurfacesTitle"),
						children: LG_SURFACES.map((surface) => {
							const on = value(surface.field, surface.defaultOn) === true;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${LiquidGlassPanel_default.lgChip} ${on ? LiquidGlassPanel_default.lgChipOn : ""}`,
								"aria-pressed": on,
								disabled: !enabled,
								onClick: () => push(surface.field, !on, true),
								children: t(`lgSurface_${surface.key}`)
							}, surface.key);
						})
					})),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: LiquidGlassPanel_default.lgNote,
						children: t("lgNote")
					})
				]
			}),
			row(`${LiquidGlassPanel_default.row} ${LiquidGlassPanel_default.rowDivider}`, "lgResetTitle", "lgResetDesc", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: LiquidGlassPanel_default.selector,
				onClick: () => {
					clearPending();
					runBulk(resetLiquid());
				},
				children: t("lgReset")
			}))
		]
	});
}

//#endregion
//#region src/client/appearance/AppearanceSection.tsx
const GLASS_OPTIONS = [
	{
		id: "off",
		label: "glass.off"
	},
	{
		id: "light",
		label: "glass.light"
	},
	{
		id: "frosted",
		label: "glass.frosted"
	},
	{
		id: "mica",
		label: "glass.mica"
	}
];
const SLIDERS = [
	{
		field: "surfaceOpacity",
		label: "surfaceOpacity"
	},
	{
		field: "sidebarOpacity",
		label: "sidebarOpacity"
	},
	{
		field: "chatSurfaceOpacity",
		label: "chatSurfaceOpacity"
	},
	{
		field: "inputOpacity",
		label: "inputOpacity"
	},
	{
		field: "codeBlockOpacity",
		label: "codeBlockOpacity"
	},
	{
		field: "darkSurfaceOpacity",
		label: "darkSurfaceOpacity"
	}
];
const TONE_OPTIONS = [
	{
		id: "inherit",
		label: "tone.inherit"
	},
	{
		id: "soft",
		label: "tone.soft"
	},
	{
		id: "dim",
		label: "tone.dim"
	},
	{
		id: "bright",
		label: "tone.bright"
	}
];
/** Shadow geometry multiplier for the gallery thumbnails (the real window is several times wider). */
const THUMB_SHADOW_SCALE = .25;
/** Label of the default glass level (an unknown level reads as the default one). */
const DEFAULT_GLASS_LABEL = GLASS_OPTIONS.find((option) => option.id === DEFAULTS.glass)?.label ?? "glass.frosted";
/** Locale key of a preset's glass level. */
const glassLabelKey = (glass) => GLASS_OPTIONS.find((option) => option.id === glass)?.label ?? DEFAULT_GLASS_LABEL;
const previewStyleOf = (vars) => vars;
/** One parameter-group card with a "恢复本组默认" action. */
function GroupCard({ title, resetLabel, group, writable, onReset, children }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: AppearanceSection_default.card,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: AppearanceSection_default.groupHeader,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
				className: AppearanceSection_default.cardTitle,
				children: title
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: AppearanceSection_default.groupReset,
				disabled: !writable,
				onClick: () => onReset(group),
				children: resetLabel
			})]
		}), children]
	});
}
/**
* One preset-card: a real button (keyboard Enter/Space) with an optional
* remove action rendered as a sibling — never nested inside the button. The
* thumbnail is a miniature of the real window: the strip is the wallpaper
* under the frame (canvas → body surface → gradient → dark scrim → frame
* fill), the inset window stacks the columns' translucent fills over it, so
* lightness, hue, radius, shadow and accent read the same here as after the
* click (see preset-preview.ts).
* Memoized: a slider drag re-renders the section on every tick, and only the
* card whose paint model changed needs to re-render.
*/
const PresetCard = (0, react.memo)(function PresetCard$1({ id, name, description, glassLabel, active, badge, disabled, previewStyle, onSelect, onRemove, removeLabel }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: AppearanceSection_default.presetItem,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
			type: "button",
			className: `${AppearanceSection_default.presetCard}${active ? ` ${AppearanceSection_default.presetCardActive}` : ""}`,
			style: previewStyle,
			disabled,
			"aria-pressed": active,
			onClick: () => onSelect(id),
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: AppearanceSection_default.presetPreview,
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: AppearanceSection_default.presetWindow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: AppearanceSection_default.presetSide,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.presetNavActive }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.presetNavLine })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: AppearanceSection_default.presetMain,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.presetText }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: `${AppearanceSection_default.presetText} ${AppearanceSection_default.presetTextShort}` }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.presetThumb }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: AppearanceSection_default.presetComposer,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.presetSend })
								})
							]
						})]
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: AppearanceSection_default.presetHeading,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearanceSection_default.presetName,
						children: name
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearanceSection_default.presetGlass,
						children: glassLabel
					})]
				}),
				active ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: AppearanceSection_default.presetBadge,
					children: badge
				}) : null,
				description !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: AppearanceSection_default.presetDesc,
					children: description
				}) : null
			]
		}), onRemove !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
			type: "button",
			className: AppearanceSection_default.presetRemove,
			"aria-label": removeLabel,
			disabled,
			onClick: () => onRemove(id),
			children: "✕"
		}) : null]
	});
});
/**
* Render the appearance section content.
* @param props - composed slot props + injected controller face.
* @returns the section element tree.
*/
function AppearanceSection({ t, useAppearance, setField, applyFontPreset, randomInspiration, resetGroup, preview, applyPreset, saveMyPreset, removeMyPreset, applyMyPreset, cancelPreview, save, resetAll, renderSlot, close, setLiquid, previewLiquid, resetLiquid, applyLiquidPreset }) {
	const state$2 = useAppearance((value) => value);
	const translator = t;
	const draft = state$2.draft;
	const [presetName, setPresetName] = (0, react.useState)("");
	const num$1 = (field, fallback) => typeof draft[field] === "number" ? draft[field] : fallback;
	const str = (field, fallback) => typeof draft[field] === "string" ? draft[field] : fallback;
	const bool = (field, fallback) => typeof draft[field] === "boolean" ? draft[field] : fallback;
	const accent = str("accent", DEFAULTS.accent);
	const swatches = (0, react.useMemo)(() => harmonySwatches(accent), [accent]);
	const handlePreset = (0, react.useCallback)((id) => {
		applyPreset(id);
	}, [applyPreset]);
	const handleMyPreset = (0, react.useCallback)((id) => {
		applyMyPreset(id);
	}, [applyMyPreset]);
	const handleRemoveMyPreset = (0, react.useCallback)((id) => {
		removeMyPreset(id);
	}, [removeMyPreset]);
	const handleSaveMyPreset = () => {
		saveMyPreset(presetName);
		setPresetName("");
	};
	const handlePreview = () => {
		preview();
		close();
	};
	const alphaScale = previewMaterialOf(state$2.shown).alphaScale;
	const presetThumbs = (0, react.useMemo)(() => Object.fromEntries(PRESETS.map((preset) => [preset.id, previewStyleOf(presetPreviewVars(preset.config, { alphaScale }, THUMB_SHADOW_SCALE, cssSupports))])), [alphaScale]);
	const myThumbs = (0, react.useMemo)(() => Object.fromEntries(state$2.myPresets.map((preset) => [preset.id, previewStyleOf(presetPreviewVars(preset.config, { alphaScale }, THUMB_SHADOW_SCALE, cssSupports))])), [state$2.myPresets, alphaScale]);
	const activeStyle = (0, react.useMemo)(() => previewStyleOf(themePreviewVars(state$2.shown, {
		material: previewMaterialOf(state$2.shown),
		shadowScale: THUMB_SHADOW_SCALE,
		supports: cssSupports
	})), [state$2.shown]);
	const fontPresetId = FONT_PRESETS.find((preset) => preset.uiFont === str("fontFamily", "") && preset.codeFont === str("codeFontFamily", ""))?.id ?? "__custom__";
	const toneOptionRows = (0, react.useMemo)(() => TONE_OPTIONS.map((option) => ({
		id: option.id,
		label: translator(option.label)
	})), [translator]);
	const fontOptionRows = (0, react.useMemo)(() => [...FONT_PRESETS.map((preset) => ({
		id: preset.id,
		label: translator(preset.nameKey)
	})), {
		id: "__custom__",
		label: translator("fontCustom")
	}], [translator]);
	const editable = state$2.writable && !state$2.saving;
	if (state$2.status === "loading") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: AppearanceSection_default.section,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
			className: AppearanceSection_default.heading,
			children: translator("title")
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: AppearanceSection_default.skeleton,
			"aria-busy": "true",
			"aria-label": translator("loading"),
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.skeletonRow }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.skeletonRow }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: AppearanceSection_default.skeletonRow })
			]
		})]
	});
	if (state$2.status === "unavailable") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: AppearanceSection_default.section,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
				className: AppearanceSection_default.heading,
				children: translator("title")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: AppearanceSection_default.intro,
				children: translator("unavailable")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: AppearanceSection_default.hint,
				children: translator("unavailableHint")
			})
		]
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: AppearanceSection_default.section,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
				className: AppearanceSection_default.heading,
				children: translator("title")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: AppearanceSection_default.intro,
				children: translator("intro")
			}),
			state$2.error !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: AppearanceSection_default.writeError,
				role: "alert",
				children: translator("writeFailed")
			}) : null,
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: AppearanceSection_default.preference,
				children: renderSlot("settings.appearance.item", {})
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: AppearanceSection_default.card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.groupHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: AppearanceSection_default.cardTitle,
							children: translator("previewTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: AppearanceSection_default.inspire,
							disabled: !editable,
							onClick: randomInspiration,
							children: translator("randomInspiration")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AppearancePreview, {
						config: state$2.draftConfig,
						badgeLabel: translator("previewBadge")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: AppearanceSection_default.hint,
						children: translator("previewHint")
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: AppearanceSection_default.card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: AppearanceSection_default.cardTitle,
						children: translator("presetTitle")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: AppearanceSection_default.hint,
						children: translator("presetHint")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: AppearanceSection_default.presetGrid,
						children: PRESETS.map((preset) => {
							const active = state$2.activePreset?.kind === "shipped" && state$2.activePreset.id === preset.id;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PresetCard, {
								id: preset.id,
								name: translator(preset.nameKey),
								description: translator(preset.descriptionKey),
								glassLabel: translator(glassLabelKey(preset.config.glass)),
								active,
								badge: translator("activePreset"),
								disabled: !editable,
								previewStyle: active ? activeStyle : presetThumbs[preset.id],
								onSelect: handlePreset
							}, preset.id);
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.presetSaveRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: AppearanceSection_default.presetNameInput,
							type: "text",
							value: presetName,
							placeholder: translator("myPresetName"),
							disabled: !editable,
							onChange: (event) => setPresetName(event.target.value),
							onKeyDown: (event) => {
								if (event.key === "Enter") handleSaveMyPreset();
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: AppearanceSection_default.presetSave,
							disabled: !editable || presetName.trim() === "",
							onClick: handleSaveMyPreset,
							children: translator("saveMyPreset")
						})]
					}),
					state$2.myPresets.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: AppearanceSection_default.presetGrid,
						children: state$2.myPresets.map((preset) => {
							const active = state$2.activePreset?.kind === "my" && state$2.activePreset.id === preset.id;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PresetCard, {
								id: preset.id,
								name: preset.name,
								glassLabel: translator(glassLabelKey(preset.config.glass)),
								active,
								badge: translator("activePreset"),
								disabled: !editable,
								previewStyle: active ? activeStyle : myThumbs[preset.id],
								onSelect: handleMyPreset,
								removeLabel: translator("removeMyPreset"),
								onRemove: handleRemoveMyPreset
							}, preset.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(GroupCard, {
				title: translator("groupBackground"),
				resetLabel: translator("groupReset"),
				group: "background",
				writable: editable,
				onReset: resetGroup,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: AppearanceSection_default.label,
								htmlFor: "appearance-wallpaper",
								children: translator("wallpaper")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "appearance-wallpaper",
								className: AppearanceSection_default.text,
								type: "text",
								value: str("wallpaper", ""),
								disabled: !editable,
								onChange: (event) => setField("wallpaper", event.target.value)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: AppearanceSection_default.hint,
								children: translator("wallpaperHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: AppearanceSection_default.label,
								htmlFor: "appearance-gradient",
								children: translator("gradient")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "appearance-gradient",
								className: AppearanceSection_default.text,
								type: "text",
								value: str("gradient", ""),
								disabled: !editable,
								onChange: (event) => setField("gradient", event.target.value)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: AppearanceSection_default.hint,
								children: translator("gradientHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: AppearanceSection_default.label,
							htmlFor: "appearance-darkScrim",
							children: translator("darkScrim")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: AppearanceSection_default.slider,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "appearance-darkScrim",
								className: AppearanceSection_default.range,
								type: "range",
								min: 0,
								max: 100,
								value: num$1("darkScrim", 0),
								style: { ["--fill"]: `${num$1("darkScrim", 0)}%` },
								disabled: !editable,
								onChange: (event) => setField("darkScrim", Number(event.target.value))
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: AppearanceSection_default.rangeValue,
								children: [num$1("darkScrim", 0), "%"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: AppearanceSection_default.label,
							htmlFor: "appearance-wallpaperTone",
							children: translator("wallpaperTone")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AppearanceSelect, {
							id: "appearance-wallpaperTone",
							value: str("wallpaperTone", "inherit"),
							disabled: !editable,
							options: toneOptionRows,
							onSelect: (value) => setField("wallpaperTone", value)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(GroupCard, {
				title: translator("groupColor"),
				resetLabel: translator("groupReset"),
				group: "color",
				writable: editable,
				onReset: resetGroup,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: AppearanceSection_default.label,
							htmlFor: "appearance-accent",
							children: translator("accent")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: AppearanceSection_default.slider,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "appearance-accent",
								className: AppearanceSection_default.color,
								type: "color",
								value: accent,
								disabled: !editable,
								onChange: (event) => setField("accent", event.target.value)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: AppearanceSection_default.text,
								type: "text",
								value: accent,
								disabled: !editable,
								onChange: (event) => setField("accent", event.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: AppearanceSection_default.label,
								children: translator("accentPalette")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: AppearanceSection_default.swatches,
								children: swatches.map((color) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: AppearanceSection_default.swatch,
									style: { background: color },
									title: color,
									"aria-label": color,
									disabled: !editable,
									onClick: () => setField("accent", color)
								}, color))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: AppearanceSection_default.hint,
								children: translator("accentPaletteHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: AppearanceSection_default.label,
							htmlFor: "appearance-autoAccent",
							children: translator("autoAccent")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: AppearanceSection_default.check,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "appearance-autoAccent",
								className: AppearanceSection_default.checkbox,
								type: "checkbox",
								checked: bool("autoAccent", false),
								disabled: !editable,
								onChange: (event) => setField("autoAccent", event.target.checked)
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: AppearanceSection_default.label,
								htmlFor: "appearance-darkAccent",
								children: translator("darkAccent")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: AppearanceSection_default.slider,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "appearance-darkAccent",
									className: AppearanceSection_default.color,
									type: "color",
									value: str("darkAccent", "") || DEFAULTS.accent,
									disabled: !editable,
									onChange: (event) => setField("darkAccent", event.target.value)
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: AppearanceSection_default.text,
									type: "text",
									value: str("darkAccent", ""),
									placeholder: translator("darkAccentPlaceholder"),
									disabled: !editable,
									onChange: (event) => setField("darkAccent", event.target.value)
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: AppearanceSection_default.hint,
								children: translator("darkAccentHint")
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(GroupCard, {
				title: translator("groupSurface"),
				resetLabel: translator("groupReset"),
				group: "surface",
				writable: editable,
				onReset: resetGroup,
				children: SLIDERS.map((slider) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: AppearanceSection_default.row,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: AppearanceSection_default.label,
						htmlFor: `appearance-${slider.field}`,
						children: translator(slider.label)
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: AppearanceSection_default.slider,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: `appearance-${slider.field}`,
							className: AppearanceSection_default.range,
							type: "range",
							min: 0,
							max: 100,
							value: num$1(slider.field, 100),
							style: { ["--fill"]: `${num$1(slider.field, 100)}%` },
							disabled: !editable,
							onChange: (event) => setField(slider.field, Number(event.target.value))
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: AppearanceSection_default.rangeValue,
							children: [num$1(slider.field, 100), "%"]
						})]
					})]
				}, slider.field))
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(GroupCard, {
				title: translator("groupTypography"),
				resetLabel: translator("groupReset"),
				group: "typography",
				writable: editable,
				onReset: resetGroup,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: AppearanceSection_default.label,
								htmlFor: "appearance-fontPreset",
								children: translator("fontPreset")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(AppearanceSelect, {
								id: "appearance-fontPreset",
								value: fontPresetId,
								disabled: !editable,
								options: fontOptionRows,
								onSelect: (id) => {
									if (id !== "__custom__") applyFontPreset(id);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: AppearanceSection_default.hint,
								children: translator("fontPresetHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: AppearanceSection_default.label,
							htmlFor: "appearance-font",
							children: translator("fontFamily")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: "appearance-font",
							className: AppearanceSection_default.text,
							type: "text",
							value: str("fontFamily", ""),
							disabled: !editable,
							onChange: (event) => setField("fontFamily", event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: AppearanceSection_default.label,
							htmlFor: "appearance-codeFont",
							children: translator("codeFontFamily")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: "appearance-codeFont",
							className: AppearanceSection_default.text,
							type: "text",
							value: str("codeFontFamily", ""),
							disabled: !editable,
							onChange: (event) => setField("codeFontFamily", event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: AppearanceSection_default.row,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: AppearanceSection_default.label,
								htmlFor: "appearance-fontScale",
								children: translator("fontScale")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: AppearanceSection_default.slider,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "appearance-fontScale",
									className: AppearanceSection_default.range,
									type: "range",
									min: .9,
									max: 1.1,
									step: .05,
									value: num$1("fontScale", 1),
									style: { ["--fill"]: `${(num$1("fontScale", 1) - .9) / .2 * 100}%` },
									disabled: !editable,
									onChange: (event) => setField("fontScale", Number(event.target.value))
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: AppearanceSection_default.rangeValue,
									children: ["×", num$1("fontScale", 1).toFixed(2)]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: AppearanceSection_default.hint,
								children: translator("fontScaleHint")
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(GroupCard, {
				title: translator("refineTitle"),
				resetLabel: translator("groupReset"),
				group: "refine",
				writable: editable,
				onReset: resetGroup,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: AppearanceSection_default.row,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: AppearanceSection_default.label,
						htmlFor: "appearance-focusGlow",
						children: translator("focusGlow")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearanceSection_default.check,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: "appearance-focusGlow",
							className: AppearanceSection_default.checkbox,
							type: "checkbox",
							checked: str("focusGlow", "inherit") === "on",
							disabled: !editable,
							onChange: (event) => setField("focusGlow", event.target.checked ? "on" : "inherit")
						})
					})]
				}), ["scrollbarAccent", "vignette"].map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: AppearanceSection_default.row,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: AppearanceSection_default.label,
						htmlFor: `appearance-${field}`,
						children: translator(field)
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearanceSection_default.check,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: `appearance-${field}`,
							className: AppearanceSection_default.checkbox,
							type: "checkbox",
							checked: bool(field, false),
							disabled: !editable,
							onChange: (event) => setField(field, event.target.checked)
						})
					})]
				}, field))]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LiquidGlassPanel, {
				liquid: state$2.section,
				setLiquid,
				previewLiquid,
				resetLiquid,
				applyLiquidPreset,
				t: translator
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: AppearanceSection_default.footer,
				children: [
					state$2.dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearanceSection_default.dirty,
						children: translator("dirty")
					}) : null,
					state$2.previewing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: AppearanceSection_default.previewing,
						children: translator("previewing")
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: AppearanceSection_default.reset,
						disabled: !editable,
						onClick: resetAll,
						children: translator("reset")
					}),
					state$2.previewing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: AppearanceSection_default.cancel,
						disabled: !editable,
						onClick: cancelPreview,
						children: translator("cancelPreview")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: AppearanceSection_default.preview,
						disabled: !state$2.dirty || !state$2.writable || state$2.saving,
						onClick: handlePreview,
						children: translator("preview")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: AppearanceSection_default.save,
						disabled: !state$2.dirty || !state$2.writable || state$2.saving,
						onClick: save,
						children: state$2.saving ? translator("saving") : translator("save")
					})
				]
			})
		]
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\appearance\PreviewBar.module.css.mjs
const css$10 = ".PreviewBar_hint{position:fixed;bottom:20px;left:50%;transform:translate(-50%);z-index:70;padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-overlay) 92%,transparent);box-shadow:var(--dsw-shadow-lv3);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);pointer-events:auto;cursor:pointer}.PreviewBar_hint:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-overlay)}";
const tagId$10 = "@linrx-223/dsh-messy-ui/PreviewBar.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$10) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$10;
	tag.textContent = css$10;
	document.head.appendChild(tag);
}
var PreviewBar_default = { hint: "PreviewBar_hint" };

//#endregion
//#region src/client/appearance/PreviewBar.tsx
/** The exit key shown in the hint and listened for. */
const EXIT_KEY = "F2";
/**
* Render the clean preview hint (null while not previewing).
* @param props - composed slot props + injected exit action.
* @returns the hint element tree, or null.
*/
function PreviewBar({ t, usePreviewVisible, onExit }) {
	const visible = usePreviewVisible((value) => value);
	const translator = t;
	(0, react.useEffect)(() => {
		if (!visible) return;
		const onKey = (event) => {
			if (event.key === EXIT_KEY) {
				event.preventDefault();
				onExit();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [visible, onExit]);
	if (!visible) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		type: "button",
		className: PreviewBar_default.hint,
		role: "status",
		onClick: onExit,
		children: translator("previewingBar")
	});
}

//#endregion
//#region src/client/usage.ts
/** All ranges, in display order. */
const USAGE_RANGES = [
	"year",
	"month",
	"week",
	"days3"
];
const DAY_MS = 864e5;
/** Window start (ms epoch); sessions updated at/after it count. */
function rangeStartMs(range, now) {
	switch (range) {
		case "year": return now - 365 * DAY_MS;
		case "month": return now - 30 * DAY_MS;
		case "week": return now - 7 * DAY_MS;
		case "days3": return now - 3 * DAY_MS;
	}
}
/** Zero aggregate. */
const EMPTY_USAGE = {
	sessions: 0,
	turns: 0,
	steps: 0,
	inputTokens: 0,
	outputTokens: 0,
	cacheReadTokens: 0,
	cacheWriteTokens: 0,
	llmMs: 0,
	toolMs: 0
};
const num = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
/**
* Decode one session row's projection values into a {@link SessionUsageRow}.
* @param updatedAt - the session's activity timestamp.
* @param projectionValues - the row's projectionValues map (may be undefined).
* @returns the leniently decoded row.
*/
function decodeUsageRow(updatedAt, projectionValues) {
	const usage = projectionValues?.["tokenUsage"];
	const stats = projectionValues?.["sessionStats"];
	const decodeBuckets = (value) => value === null || typeof value !== "object" ? null : {
		uncachedInputTokens: num(value.uncachedInputTokens),
		outputTokens: num(value.outputTokens),
		cacheReadTokens: num(value.cacheReadTokens),
		cacheWriteTokens: num(value.cacheWriteTokens)
	};
	const byModelRaw = usage !== null && typeof usage === "object" ? usage.byModel : void 0;
	let byModel = null;
	if (byModelRaw !== null && typeof byModelRaw === "object" && !Array.isArray(byModelRaw)) {
		byModel = {};
		for (const [modelKey, buckets] of Object.entries(byModelRaw)) {
			const decoded = decodeBuckets(buckets);
			if (decoded !== null) byModel[modelKey] = decoded;
		}
		if (Object.keys(byModel).length === 0) byModel = null;
	}
	return {
		updatedAt,
		usage: decodeBuckets(usage),
		byModel,
		stats: stats === null || typeof stats !== "object" ? null : {
			turns: num(stats.turns),
			steps: num(stats.steps),
			llmMs: num(stats.llmMs),
			toolMs: num(stats.toolMs)
		}
	};
}
/** Total provider tokens in one usage bucket (all four disjoint buckets). */
function usageTokens(usage) {
	return usage.uncachedInputTokens + usage.cacheReadTokens + usage.cacheWriteTokens + usage.outputTokens;
}
/**
* The row's usage slice for a model filter: the per-model buckets when a
* model key is selected, otherwise the row totals. Null when the slice is
* unavailable.
* @param row - a decoded session row.
* @param modelKey - selected model (`${provider}:${model}`) or null for all models.
* @returns the usage slice, or null.
*/
function usageOfRow(row, modelKey) {
	if (modelKey === null) return row.usage;
	return row.byModel?.[modelKey] ?? null;
}
/**
* The model keys (in first-seen order) any session reported usage for —
* the model-selector options.
* @param rows - decoded session rows.
* @returns `provider:model` keys, deduplicated in first-seen order.
*/
function usageModelKeys(rows) {
	const keys = [];
	const seen = new Set();
	for (const row of rows) {
		if (row.byModel === null) continue;
		for (const modelKey of Object.keys(row.byModel)) if (!seen.has(modelKey)) {
			seen.add(modelKey);
			keys.push(modelKey);
		}
	}
	return keys;
}
/**
* Aggregate session rows whose activity falls inside the range window.
* @param rows - decoded session rows.
* @param range - the time window.
* @param now - reference "now" (ms epoch).
* @param modelKey - optional model filter (`${provider}:${model}`); null aggregates all models.
* @returns summed figures.
*/
function aggregateUsage(rows, range, now, modelKey = null) {
	const cutoff = rangeStartMs(range, now);
	const total = { ...EMPTY_USAGE };
	for (const row of rows) {
		if (row.updatedAt < cutoff) continue;
		const usage = usageOfRow(row, modelKey);
		if (modelKey !== null && usage === null) continue;
		total.sessions += 1;
		if (row.stats !== null) {
			total.turns += row.stats.turns;
			total.steps += row.stats.steps;
			total.llmMs += row.stats.llmMs;
			total.toolMs += row.stats.toolMs;
		}
		if (usage !== null) {
			total.inputTokens += usage.uncachedInputTokens;
			total.outputTokens += usage.outputTokens;
			total.cacheReadTokens += usage.cacheReadTokens;
			total.cacheWriteTokens += usage.cacheWriteTokens;
		}
	}
	return total;
}
/**
* Bucket token totals for a range's bar chart. Adaptive granularity: 12
* monthly buckets for the year, 4 weekly for the month, daily for week/days3.
* @param rows - decoded session rows.
* @param range - the time window.
* @param now - reference "now".
* @param modelKey - optional model filter; null aggregates all models.
* @returns buckets from oldest to newest.
*/
function usageByBucket(rows, range, now, modelKey = null) {
	const cutoff = rangeStartMs(range, now);
	const count = range === "year" ? 12 : range === "month" ? 4 : range === "week" ? 7 : 3;
	const width = Math.max(1, (now - cutoff) / count);
	const buckets = new Array(count).fill(0).map((_, index) => ({
		start: cutoff + index * width,
		tokens: 0
	}));
	for (const row of rows) {
		if (row.updatedAt < cutoff) continue;
		const usage = usageOfRow(row, modelKey);
		if (usage === null) continue;
		const age = Math.max(0, now - row.updatedAt);
		const index = Math.max(0, Math.min(count - 1, count - 1 - Math.floor(age / width)));
		buckets[index].tokens += usageTokens(usage);
	}
	return buckets;
}
/** Compact token formatter (1.2K / 3.5M); locale pinned for stable width. */
const COMPACT_TOKENS = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1
});
/** Format a token count compactly (1.2K / 3.5M). */
function formatTokens(count) {
	if (!Number.isFinite(count) || count <= 0) return "0";
	return COMPACT_TOKENS.format(count);
}
/** Format a duration compactly (45s / 12m 30s / 3h 12m). */
function formatDuration(ms) {
	const seconds = Math.round(ms / 1e3);
	if (seconds < 60) return `${seconds}s`;
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
	const hours = Math.floor(minutes / 60);
	return `${hours}h ${minutes % 60}m`;
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\usage\UsagePanel.module.css.mjs
const css$9 = ".UsagePanel_section{display:flex;flex-direction:column;gap:var(--dsu-space-3, 12px)}.UsagePanel_toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px}.UsagePanel_model{display:inline-flex;align-items:center;justify-content:space-between;gap:8px;height:26px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 70%,transparent);color:var(--dsw-alias-label-secondary);font-size:12px;cursor:pointer}.UsagePanel_model:hover{color:var(--dsw-alias-label-primary)}.UsagePanel_chevron{flex:none;color:var(--dsw-alias-label-tertiary)}.UsagePanel_intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.UsagePanel_tabs{display:inline-flex;gap:6px;padding:3px;border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 70%,transparent);border:1px solid var(--dsw-alias-border-l2);width:fit-content}.UsagePanel_tab{height:26px;padding:0 12px;border:none;border-radius:7px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:26px;cursor:pointer}.UsagePanel_tabActive{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground)}.UsagePanel_kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.UsagePanel_kpi{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent)}.UsagePanel_kpiLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.UsagePanel_kpiValue{font-size:18px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary)}.UsagePanel_kpiSub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}.UsagePanel_breakdown{display:flex;flex-direction:column;gap:8px}.UsagePanel_breakdownLabel{font-size:13px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-primary)}.UsagePanel_bars{display:flex;align-items:flex-end;gap:6px;height:90px;padding:10px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent)}.UsagePanel_barWrap{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}.UsagePanel_bar{width:70%;min-height:2px;border-radius:4px 4px 2px 2px;background:linear-gradient(180deg,var(--dsw-alias-brand-primary),color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-static-neutral-bluish-00)));opacity:.9}.UsagePanel_barLabel{font-size:10px;line-height:12px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;max-width:100%;text-overflow:ellipsis}.UsagePanel_top{display:flex;flex-direction:column;gap:6px}.UsagePanel_topRow{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-base) 70%,transparent);font-size:13px;line-height:20px}.UsagePanel_topRank{flex:none;width:20px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:12px}.UsagePanel_topTitle{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary)}.UsagePanel_topTokens{flex:none;font-weight:600;color:var(--dsw-alias-label-primary)}.UsagePanel_empty{padding:16px 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary)}.UsagePanel_skeleton{display:flex;flex-direction:column;gap:10px;padding:12px 0}.UsagePanel_skeletonRow{height:32px;border-radius:var(--dsu-radius, 8px);background:linear-gradient(90deg,var(--dsw-alias-bg-module-platform) 25%,color-mix(in srgb,var(--dsw-alias-bg-module-platform) 60%,var(--dsw-alias-bg-base)) 50%,var(--dsw-alias-bg-module-platform) 75%);background-size:200% 100%;animation:UsagePanel_dsuSkeleton 1.4s ease-in-out infinite}@keyframes UsagePanel_dsuSkeleton{0%{background-position:200% 0}to{background-position:-200% 0}}@media(prefers-reduced-motion:reduce){.UsagePanel_skeletonRow{animation:none}}@media(max-width:560px){.UsagePanel_toolbar{flex-wrap:wrap}.UsagePanel_tabs{max-width:100%}}";
const tagId$9 = "@linrx-223/dsh-messy-ui/UsagePanel.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$9) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$9;
	tag.textContent = css$9;
	document.head.appendChild(tag);
}
var UsagePanel_default = {
	section: "UsagePanel_section",
	toolbar: "UsagePanel_toolbar",
	model: "UsagePanel_model",
	chevron: "UsagePanel_chevron",
	intro: "UsagePanel_intro",
	tabs: "UsagePanel_tabs",
	tab: "UsagePanel_tab",
	tabActive: "UsagePanel_tabActive",
	kpis: "UsagePanel_kpis",
	kpi: "UsagePanel_kpi",
	kpiLabel: "UsagePanel_kpiLabel",
	kpiValue: "UsagePanel_kpiValue",
	kpiSub: "UsagePanel_kpiSub",
	breakdown: "UsagePanel_breakdown",
	breakdownLabel: "UsagePanel_breakdownLabel",
	bars: "UsagePanel_bars",
	barWrap: "UsagePanel_barWrap",
	bar: "UsagePanel_bar",
	barLabel: "UsagePanel_barLabel",
	top: "UsagePanel_top",
	topRow: "UsagePanel_topRow",
	topRank: "UsagePanel_topRank",
	topTitle: "UsagePanel_topTitle",
	topTokens: "UsagePanel_topTokens",
	empty: "UsagePanel_empty",
	skeleton: "UsagePanel_skeleton",
	skeletonRow: "UsagePanel_skeletonRow",
	dsuSkeleton: "UsagePanel_dsuSkeleton"
};

//#endregion
//#region src/client/usage/UsagePanel.tsx
/** Locale-aware percent formatter (12.3%). */
const PERCENT = new Intl.NumberFormat(void 0, {
	style: "percent",
	maximumFractionDigits: 1
});
function bucketLabel(start, range) {
	const date = new Date(start);
	if (range === "year") return date.toLocaleDateString(void 0, { month: "short" });
	if (range === "month") return date.toLocaleDateString(void 0, {
		month: "short",
		day: "numeric"
	});
	return date.toLocaleDateString(void 0, { weekday: "short" });
}
/** Display label for a `provider:model` key. */
const modelLabel = (modelKey) => modelKey.replace(":", " / ");
/**
* Render the usage panel content.
* @param props - sessions hook + translator.
* @returns the panel element tree.
*/
function UsagePanel({ useSessions, t }) {
	const list = useSessions((value) => value);
	const [range, setRange] = (0, react.useState)("week");
	const [modelKey, setModelKey] = (0, react.useState)(null);
	const [modelOpen, setModelOpen] = (0, react.useState)(false);
	const tabsId = (0, react.useId)();
	const panelId = `${tabsId}-panel`;
	const tabId = (id) => `${tabsId}-${id}`;
	const now = Date.now();
	if (list.phase === "pending") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: UsagePanel_default.skeleton,
		"aria-busy": "true",
		"aria-label": t("loading"),
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: UsagePanel_default.skeletonRow }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: UsagePanel_default.skeletonRow }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: UsagePanel_default.skeletonRow })
		]
	});
	let modelKeys;
	let activeModel;
	let total;
	let buckets;
	let top;
	try {
		const summaries = Object.entries(list.byId);
		const rows = summaries.map(([, summary]) => decodeUsageRow(summary.updatedAt, summary.projectionValues));
		modelKeys = usageModelKeys(rows);
		activeModel = modelKey !== null && modelKeys.includes(modelKey) ? modelKey : null;
		total = aggregateUsage(rows, range, now, activeModel);
		buckets = usageByBucket(rows, range, now, activeModel);
		const cutoff = rangeStartMs(range, now);
		top = summaries.map(([id, summary]) => {
			const row = decodeUsageRow(summary.updatedAt, summary.projectionValues);
			const usage = usageOfRow(row, activeModel);
			return {
				id,
				title: summary.displayTitle,
				updatedAt: summary.updatedAt,
				tokens: usage === null ? 0 : usageTokens(usage),
				missing: activeModel !== null && usage === null
			};
		}).filter((entry) => !entry.missing && entry.updatedAt >= cutoff).sort((a, b) => b.tokens - a.tokens).slice(0, 5);
	} catch {
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
			className: UsagePanel_default.empty,
			role: "alert",
			children: t("error")
		});
	}
	const maxTokens = Math.max(1, ...buckets.map((bucket) => bucket.tokens));
	const hitTokens = total.cacheReadTokens + total.inputTokens;
	const hitRate = hitTokens === 0 ? 0 : total.cacheReadTokens / hitTokens;
	const onTabKeyDown = (event) => {
		const index = USAGE_RANGES.indexOf(range);
		let next;
		if (event.key === "ArrowRight") next = USAGE_RANGES[(index + 1) % USAGE_RANGES.length];
		else if (event.key === "ArrowLeft") next = USAGE_RANGES[(index - 1 + USAGE_RANGES.length) % USAGE_RANGES.length];
		else if (event.key === "Home") next = USAGE_RANGES[0];
		else if (event.key === "End") next = USAGE_RANGES[USAGE_RANGES.length - 1];
		if (next === void 0) return;
		event.preventDefault();
		setRange(next);
		document.getElementById(tabId(next))?.focus();
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: UsagePanel_default.section,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: UsagePanel_default.toolbar,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: UsagePanel_default.tabs,
				role: "tablist",
				"aria-label": t("rangeAria"),
				onKeyDown: onTabKeyDown,
				children: USAGE_RANGES.map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					id: tabId(id),
					type: "button",
					role: "tab",
					"aria-selected": id === range,
					"aria-controls": panelId,
					tabIndex: id === range ? 0 : -1,
					className: id === range ? `${UsagePanel_default.tab} ${UsagePanel_default.tabActive}` : UsagePanel_default.tab,
					onClick: () => setRange(id),
					children: t(`range.${id}`)
				}, id))
			}), modelKeys.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
				open: modelOpen,
				onClose: () => {
					setModelOpen(false);
				},
				items: [{
					id: "",
					label: t("model.all")
				}, ...modelKeys.map((key) => ({
					id: key,
					label: modelLabel(key)
				}))],
				selectedId: activeModel ?? "",
				onSelect: (id) => {
					setModelOpen(false);
					setModelKey(id === "" ? null : id);
				},
				align: "end",
				portal: true,
				anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: UsagePanel_default.model,
					"aria-label": t("model.all"),
					"aria-haspopup": "menu",
					"aria-expanded": modelOpen,
					onClick: () => {
						setModelOpen((value) => !value);
					},
					children: [activeModel === null ? t("model.all") : modelLabel(activeModel), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: UsagePanel_default.chevron })]
				})
			})]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			id: panelId,
			role: "tabpanel",
			"aria-labelledby": tabId(range),
			children: total.sessions === 0 && total.inputTokens === 0 && total.outputTokens === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: UsagePanel_default.empty,
				children: t("empty")
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: UsagePanel_default.kpis,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.kpi,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.kpiLabel,
								children: t("kpi.total")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.kpiValue,
								children: formatTokens(total.inputTokens + total.outputTokens + total.cacheReadTokens + total.cacheWriteTokens)
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.kpi,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiLabel,
									children: t("kpi.input")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiValue,
									children: formatTokens(total.inputTokens)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: UsagePanel_default.kpiSub,
									children: [
										formatTokens(total.cacheWriteTokens),
										" ",
										t("kpi.write")
									]
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.kpi,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.kpiLabel,
								children: t("kpi.output")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.kpiValue,
								children: formatTokens(total.outputTokens)
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.kpi,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiLabel,
									children: t("kpi.cache")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiValue,
									children: formatTokens(total.cacheReadTokens)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: UsagePanel_default.kpiSub,
									children: [
										t("kpi.cacheRate"),
										" ",
										PERCENT.format(hitRate)
									]
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.kpi,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiLabel,
									children: t("kpi.time")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiValue,
									children: formatDuration(total.llmMs)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: UsagePanel_default.kpiSub,
									children: [
										formatDuration(total.toolMs),
										" ",
										t("kpi.tool")
									]
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.kpi,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiLabel,
									children: t("kpi.sessions")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: UsagePanel_default.kpiValue,
									children: total.sessions
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: UsagePanel_default.kpiSub,
									children: [
										t("kpi.steps"),
										" ",
										total.steps
									]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: UsagePanel_default.breakdown,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: UsagePanel_default.breakdownLabel,
						children: t("breakdown")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: UsagePanel_default.bars,
						children: buckets.map((bucket) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: UsagePanel_default.barWrap,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: UsagePanel_default.bar,
								role: "img",
								"aria-label": `${bucketLabel(bucket.start, range)}: ${formatTokens(bucket.tokens)}`,
								title: formatTokens(bucket.tokens),
								style: { height: `${Math.max(2, Math.round(bucket.tokens / maxTokens * 100))}%` }
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.barLabel,
								children: bucketLabel(bucket.start, range)
							})]
						}, bucket.start))
					})]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: UsagePanel_default.top,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: UsagePanel_default.breakdownLabel,
						children: t("topSessions")
					}), top.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: UsagePanel_default.empty,
						children: t("topEmpty")
					}) : top.map((entry, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: UsagePanel_default.topRow,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.topRank,
								children: index + 1
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.topTitle,
								children: entry.title
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: UsagePanel_default.topTokens,
								children: formatTokens(entry.tokens)
							})
						]
					}, entry.id))]
				})
			] })
		})]
	});
}

//#endregion
//#region src/client/usage/UsageSection.tsx
/**
* Render the usage section content.
* @param props - composed slot props + injected sessions hook.
* @returns the section element tree.
*/
function UsageSection({ t, useSessions }) {
	const translator = t;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
		className: UsagePanel_default.intro,
		children: translator("intro")
	}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UsagePanel, {
		useSessions,
		t: translator
	})] });
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\usage\UsageOverlay.module.css.mjs
const css$8 = ".UsageOverlay_backdrop{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:32px;background:var(--dsw-alias-bg-mask-1)}.UsageOverlay_panel{width:min(680px,100%);max-height:calc(100vh - 64px);display:flex;flex-direction:column;border-radius:16px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-shadow-lv3);overflow:hidden}.UsageOverlay_header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l2)}.UsageOverlay_title{margin:0;font-size:15px;line-height:22px;font-weight:600}.UsageOverlay_close{flex:none;width:28px;height:28px;border:none;border-radius:7px;background:none;color:var(--dsw-alias-label-secondary);font-size:16px;line-height:28px;cursor:pointer}.UsageOverlay_close:hover{background:var(--dsw-alias-interactive-bg-hover)}.UsageOverlay_body{padding:16px 18px 18px;overflow-y:auto}";
const tagId$8 = "@linrx-223/dsh-messy-ui/UsageOverlay.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$8) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$8;
	tag.textContent = css$8;
	document.head.appendChild(tag);
}
var UsageOverlay_default = {
	backdrop: "UsageOverlay_backdrop",
	panel: "UsageOverlay_panel",
	header: "UsageOverlay_header",
	title: "UsageOverlay_title",
	close: "UsageOverlay_close",
	body: "UsageOverlay_body"
};

//#endregion
//#region src/client/usage/UsageOverlay.tsx
/** Focusable descendants of the panel (the modal's focus trap cycle). */
const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex=\"-1\"])";
/**
* Render the usage overlay (null while hidden; Esc / backdrop / close hides it).
* @param props - composed slot props + injected hooks.
* @returns the overlay element tree, or null.
*/
function UsageOverlay({ t, useSessions, useUsageVisible }) {
	const visible = useUsageVisible((value) => value);
	const panelRef = (0, react.useRef)(null);
	(0, react.useEffect)(() => {
		if (!visible) return;
		const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		panelRef.current?.focus();
		const onKeyDown = (event) => {
			if (event.key === "Escape") {
				usageOverlay.close();
				return;
			}
			if (event.key !== "Tab") return;
			const panel = panelRef.current;
			if (panel === null) return;
			const nodes = [...panel.querySelectorAll(FOCUSABLE)].filter((node) => !node.hasAttribute("disabled"));
			if (nodes.length === 0) {
				event.preventDefault();
				panel.focus();
				return;
			}
			const first = nodes[0];
			const last = nodes[nodes.length - 1];
			if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			previous?.focus?.();
		};
	}, [visible]);
	if (!visible) return null;
	const translator = t;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: UsageOverlay_default.backdrop,
		role: "presentation",
		onClick: () => usageOverlay.close(),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			ref: panelRef,
			className: UsageOverlay_default.panel,
			role: "dialog",
			"aria-modal": "true",
			"aria-label": translator("title"),
			tabIndex: -1,
			onClick: (event) => event.stopPropagation(),
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
				className: UsageOverlay_default.header,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					className: UsageOverlay_default.title,
					children: translator("title")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: UsageOverlay_default.close,
					"aria-label": translator("close"),
					onClick: () => usageOverlay.close(),
					children: "×"
				})]
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: UsageOverlay_default.body,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UsagePanel, {
					useSessions,
					t: translator
				})
			})]
		})
	});
}

//#endregion
//#region src/client/marketplace/marketplace-locales.ts
/** Locale dictionaries for the plugin marketplace tab. */
/** Dictionary namespace owned by the marketplace surface. */
const MARKETPLACE_NS = "ui-custom.marketplace";
/** Simplified Chinese copy. */
const zh$4 = {
	tab: "插件市场",
	title: "插件市场",
	intro: "从 GitHub 发现并安装 DSH 第三方插件（DeepSeek 内置包已在 roster 中，不在此列出）。市场默认自动发现带 dsh-plugin 主题的 GitHub 插件仓库（按星标排序）；也可以在 marketplaceUrl 里配置你的清单地址，或直接填写 GitHub 仓库地址——仓库没有 marketplace.json 时会自动读取其信息生成条目。点击「安装」复制安装配置到剪贴板，粘贴到 profile 补丁文件后即自动生效（无需重启）。",
	refresh: "刷新",
	refreshing: "刷新中…",
	empty: "暂无插件。可以在 marketplaceUrl 里填写 GitHub 仓库地址（自动探测 marketplace.json，缺失时读取仓库信息），或发布 marketplace.json 清单。",
	loading: "正在加载插件清单…",
	installed: "已安装",
	install: "安装",
	copied: "已复制，请粘贴到补丁文件",
	copyFailed: "复制失败，请手动选择下方配置复制",
	installYaml: "安装配置（可手动复制）",
	source: "来源",
	"source.bundled": "内置清单",
	"source.remote": "GitHub",
	openOnGitHub: "GitHub 源码",
	installHint: "把复制的 YAML 追加到 ~/.dsh/profiles/web/cordis.patch.yml（该文件被实时监听，保存即生效）。",
	error: "清单加载失败",
	errorHint: "无法从任何配置的地址加载插件清单。请检查插件配置里的 marketplaceUrl：支持多个地址（用逗号或换行分隔），也可以直接填写 GitHub 仓库地址（自动探测 marketplace.json，缺失时读取仓库信息）；确认后重新点击刷新。",
	errorNetwork: "网络错误",
	errorHttp: "HTTP 错误",
	errorInvalid: "清单格式无效",
	total: "GitHub 插件总数",
	sort: "排序",
	"sort.stars": "按星标",
	"sort.date": "按发布日期",
	limit: "显示数量",
	limitOption: "{n} 个",
	sourceLabel: "来源：",
	totalLabel: "GitHub 插件总数："
};
/** English copy. */
const en$4 = {
	tab: "Marketplace",
	title: "Plugin Marketplace",
	intro: "Discover and install third-party DSH plugins from GitHub (DeepSeek built-ins already ship in the roster and are not listed here). The market auto-discovers GitHub plugin repos tagged with the dsh-plugin topic (sorted by stars); you can also point marketplaceUrl at your own manifest, or paste a plain GitHub repo URL — a repo without marketplace.json is resolved from its repo metadata automatically. Click Install to copy the install snippet; paste it into the profile patch file and it applies live (no restart).",
	refresh: "Refresh",
	refreshing: "Refreshing…",
	empty: "No plugins yet. Put a GitHub repo URL in marketplaceUrl (its marketplace.json is probed, falling back to the repo metadata), or publish a marketplace.json manifest.",
	loading: "Loading the plugin catalog…",
	installed: "Installed",
	install: "Install",
	copied: "Copied — paste into the patch file",
	copyFailed: "Copy failed — select the config below to copy it manually",
	installYaml: "Install config (select to copy)",
	source: "Source",
	"source.bundled": "Bundled catalog",
	"source.remote": "GitHub",
	openOnGitHub: "Source on GitHub",
	installHint: "Append the copied YAML to ~/.dsh/profiles/web/cordis.patch.yml (the file is watched; saving applies it live).",
	error: "Catalog failed to load",
	errorHint: "None of the configured sources produced a catalog. Check marketplaceUrl in the plugin config: multiple addresses are supported (comma or newline separated), and a plain GitHub repo URL is probed for marketplace.json, falling back to the repo metadata. Fix it, then refresh again.",
	errorNetwork: "Network error",
	errorHttp: "HTTP error",
	errorInvalid: "Invalid manifest",
	total: "GitHub plugins total",
	sort: "Sort",
	"sort.stars": "By stars",
	"sort.date": "By publish date",
	limit: "Show count",
	limitOption: "{n} items",
	sourceLabel: "Source: ",
	totalLabel: "GitHub plugins total: "
};

//#endregion
//#region src/client/marketplace/manifest.ts
/** Build the install snippet for one package. */
function installSnippet(id, pkg) {
	return [
		"- insert:",
		`    - id: ${id}`,
		`      name: '${pkg}'`
	].join("\n");
}
/**
* The bundled catalog: empty by design. Built-ins ship in the roster already;
* third-party plugins arrive through the configured sources and the GitHub
* discovery search (see deriveMarketplaceSources / discoverGitHubPlugins).
*/
const BUNDLED_MARKETPLACE = [];
/**
* Default remote manifest URL (GitHub raw; CORS-open). Points at the
* deepseek-harness `master` branch — the repo's default branch — where the
* manifest lives once published. A profile without an explicit
* `marketplaceUrl` shows this source's failure in the UI (instead of silently
* rendering an empty market), so the missing manifest is diagnosable.
*/
const DEFAULT_MARKETPLACE_URL = "https://raw.githubusercontent.com/deepseek-ai/deepseek-harness/master/packages/client/ui-custom/marketplace.json";
/** GitHub REST API base (CORS-open; used for repo fallback + discovery). */
const GITHUB_API = "https://api.github.com";
/** Raw-manifest candidates for a GitHub repo on the usual default branches. */
const DEFAULT_BRANCHES = ["main", "master"];
/** Derive raw-manifest URL(s) from a GitHub repo path (`owner/repo`). */
function githubRepoRawCandidates(owner, repo) {
	const clean = repo.replace(/\.git$/, "").replace(/\/+$/, "");
	return DEFAULT_BRANCHES.map((branch) => `https://raw.githubusercontent.com/${owner}/${clean}/${branch}/marketplace.json`);
}
/**
* Normalize a `marketplaceUrl` settings value into a flat list of sources.
* Pure: no DOM, no fetch.
*
* Accepted shapes, separated by commas / semicolons / whitespace / newlines
* (both ASCII and full-width separators):
*   - a raw manifest URL (`https://raw.githubusercontent.com/…/marketplace.json`)
*     or any other http(s) URL — a manifest source used as-is;
*   - a GitHub repo URL (`https://github.com/owner/repo`) — a repo source,
*     probed for its `marketplace.json` on `main` then `master`, then resolved
*     from GitHub metadata;
*   - a GitHub blob URL (`…/blob/<branch>/<path>`) — mapped to the raw URL.
*
* Unknown or malformed entries are dropped; duplicates are removed (first
* occurrence wins).
* @param setting - the raw marketplaceUrl setting ('' / undefined → no sources).
* @returns sources, in configured order.
*/
function deriveMarketplaceSources(setting) {
	const out = [];
	const seen = new Set();
	const push = (source) => {
		if (seen.has(source.label)) return;
		seen.add(source.label);
		out.push(source);
	};
	if (typeof setting !== "string" || setting.trim() === "") return out;
	const parts = setting.split(/[\s,;，；]+/).map((part) => part.trim()).filter((part) => part !== "");
	for (const part of parts) {
		const blob = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+?)\/blob\/([^/\s]+)\/(.+)$/.exec(part);
		if (blob !== null && blob[1] !== void 0 && blob[2] !== void 0 && blob[3] !== void 0 && blob[4] !== void 0) {
			push({
				kind: "manifest",
				url: `https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}/${blob[4]}`,
				label: part
			});
			continue;
		}
		const repo = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+?)(?:\/.*)?$/.exec(part);
		if (repo !== null && repo[1] !== void 0 && repo[2] !== void 0) {
			push({
				kind: "repo",
				owner: repo[1],
				repo: repo[2],
				probes: githubRepoRawCandidates(repo[1], repo[2]),
				label: `github.com/${repo[1]}/${repo[2]}`
			});
			continue;
		}
		if (/^https?:\/\//.test(part)) push({
			kind: "manifest",
			url: part,
			label: part
		});
	}
	return out;
}
/** Validate a raw manifest payload leniently. */
function parseMarketplaceManifest(value) {
	if (!Array.isArray(value) || value.length === 0) return null;
	const entries = [];
	for (const raw of value) {
		if (typeof raw !== "object" || raw === null) continue;
		const entry = raw;
		if (typeof entry.id !== "string" || typeof entry.package !== "string") continue;
		if (typeof entry.name !== "string" || typeof entry.description !== "string") continue;
		entries.push({
			id: entry.id,
			package: entry.package,
			name: entry.name,
			description: entry.description,
			repoUrl: typeof entry.repoUrl === "string" ? entry.repoUrl : "",
			installYaml: typeof entry.installYaml === "string" ? entry.installYaml : installSnippet(entry.id, entry.package)
		});
	}
	return entries.length === 0 ? null : entries;
}
/** Fetch one manifest URL and classify the outcome. */
async function fetchMarketplaceManifest(url) {
	let response;
	try {
		response = await fetch(url, { headers: { Accept: "application/json" } });
	} catch {
		return {
			ok: false,
			failure: { code: "network" }
		};
	}
	if (!response.ok) return {
		ok: false,
		failure: {
			code: "http",
			status: response.status
		}
	};
	let payload;
	try {
		payload = await response.json();
	} catch {
		return {
			ok: false,
			failure: { code: "invalid" }
		};
	}
	const entries = parseMarketplaceManifest(payload);
	if (entries === null) return {
		ok: false,
		failure: { code: "invalid" }
	};
	return {
		ok: true,
		entries
	};
}
/** One entry built from a GitHub repo, with a best-effort package name. */
function repoEntry(owner, repo, packageName, description, htmlUrl, stars, createdAt) {
	const clean = repo.replace(/\.git$/, "").replace(/\/+$/, "");
	const pkg = packageName !== "" ? packageName : `@${owner}/${clean}`;
	return {
		id: clean,
		package: pkg,
		name: `${owner}/${clean}`,
		description,
		repoUrl: htmlUrl,
		installYaml: installSnippet(clean, pkg),
		...stars !== void 0 ? { stars } : {},
		...createdAt !== void 0 ? { createdAt } : {}
	};
}
/**
* Resolve a GitHub repo into a marketplace entry from its metadata: the repos
* endpoint provides the description, and the contents endpoint provides the
* real npm package name (best-effort — a missing package.json degrades to
* `@owner/repo`). Fails only when the repo itself is unreachable.
* @param owner - the repo owner.
* @param repo - the repo name.
* @returns one entry, or a categorized failure.
*/
async function fetchRepoEntry(owner, repo) {
	const clean = repo.replace(/\.git$/, "").replace(/\/+$/, "");
	let metadata;
	try {
		const response = await fetch(`${GITHUB_API}/repos/${owner}/${clean}`, { headers: { Accept: "application/vnd.github+json" } });
		if (!response.ok) return {
			ok: false,
			failure: {
				code: "http",
				status: response.status
			}
		};
		metadata = await response.json();
	} catch {
		return {
			ok: false,
			failure: { code: "network" }
		};
	}
	let packageName = "";
	try {
		const response = await fetch(`${GITHUB_API}/repos/${owner}/${clean}/contents/package.json`, { headers: { Accept: "application/vnd.github+json" } });
		if (response.ok) {
			const payload = await response.json();
			if (typeof payload.content === "string") {
				const text = atob(payload.content.replace(/\s/g, ""));
				const manifest = JSON.parse(text);
				if (typeof manifest.name === "string" && manifest.name !== "") packageName = manifest.name;
			}
		}
	} catch {}
	return {
		ok: true,
		entries: [repoEntry(owner, clean, packageName, metadata.description ?? "", metadata.html_url ?? `https://github.com/${owner}/${clean}`, typeof metadata.stargazers_count === "number" ? metadata.stargazers_count : void 0, typeof metadata.created_at === "string" ? metadata.created_at : void 0)]
	};
}
/** The GitHub search query for the auto-discovery source (dsh-plugin topic + dsh- name). */
const DISCOVERY_QUERY = "topic:dsh-plugin dsh- in:name";
/**
* Repo names (lowercase) that are index / aggregator / docs pages rather than
* installable plugins. The name check also drops every `awesome` list (the
* GitHub query cannot reliably exclude them). Explicitly configured sources
* (manifest entries / repo URLs) are never filtered.
*/
const DISCOVERY_EXCLUDED_NAMES = new Set([
	"dsh-hub",
	"dsh-suite",
	"dsh-recommend",
	"dsh-plugin-marketplace",
	"dsh-plugin-hub",
	"dsh-handbook",
	"dsh-market"
]);
/** Whether a discovered repo name should be skipped (index/aggregator repos). */
function isExcludedDiscoveryRepo(name) {
	const lower = name.toLowerCase();
	if (lower.includes("awesome")) return true;
	return DISCOVERY_EXCLUDED_NAMES.has(lower);
}
/**
* Auto-discover third-party plugins from GitHub: repos tagged with the
* `dsh-plugin` topic and a `dsh-` name prefix. The GitHub search sorts
* natively by stars or by recency (`updated`); for the `date` mode the page is
* re-sorted by the repo's publish date (`created_at`, newest first) before the
* limit is applied. The response's `total_count` rides along so the tab can
* show how many plugins exist on GitHub. Classified failures keep the UI
* honest (network / HTTP status / invalid shape).
* @param sort - 'stars' (default) or 'date' (publish date, recent first).
* @param limit - how many entries to return (clamped to 1–100).
* @returns discovered entries + the GitHub total, or a categorized failure.
*/
async function discoverGitHubPlugins(sort, limit) {
	const count = Math.min(100, Math.max(1, Math.round(limit)));
	const order = sort === "date" ? "updated" : "stars";
	const url = `${GITHUB_API}/search/repositories?q=${encodeURIComponent(DISCOVERY_QUERY)}&sort=${order}&order=desc&per_page=${count}`;
	let response;
	try {
		response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
	} catch {
		return {
			ok: false,
			failure: { code: "network" }
		};
	}
	if (!response.ok) return {
		ok: false,
		failure: {
			code: "http",
			status: response.status
		}
	};
	let payload;
	try {
		payload = await response.json();
	} catch {
		return {
			ok: false,
			failure: { code: "invalid" }
		};
	}
	if (!Array.isArray(payload.items)) return {
		ok: false,
		failure: { code: "invalid" }
	};
	const total = typeof payload.total_count === "number" && Number.isFinite(payload.total_count) ? payload.total_count : 0;
	const items = payload.items.filter((raw) => typeof raw === "object" && raw !== null);
	if (sort === "date") items.sort((a, b) => (typeof b.created_at === "string" ? b.created_at : "").localeCompare(typeof a.created_at === "string" ? a.created_at : ""));
	const entries = [];
	for (const item of items.slice(0, count)) {
		const fullName = typeof item.full_name === "string" ? item.full_name : "";
		const name = typeof item.name === "string" ? item.name : "";
		if (fullName === "" || name === "") continue;
		if (isExcludedDiscoveryRepo(name)) continue;
		const separator = fullName.indexOf("/");
		const owner = separator > 0 ? fullName.slice(0, separator) : "";
		if (owner === "") continue;
		entries.push(repoEntry(owner, name, "", typeof item.description === "string" ? item.description : "", typeof item.html_url === "string" ? item.html_url : `https://github.com/${fullName}`, typeof item.stargazers_count === "number" ? item.stargazers_count : void 0, typeof item.created_at === "string" ? item.created_at : void 0));
	}
	if (entries.length === 0) return {
		ok: false,
		failure: { code: "invalid" }
	};
	return {
		ok: true,
		entries,
		total
	};
}
/** A `github.com/owner/repo` URL (the repo root form, trailing path ignored). */
const GITHUB_REPO_URL = /^https?:\/\/(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+?)(?:\/|$)/;
/** Cap on metadata-enrichment calls per refresh (GitHub API rate-limit courtesy). */
const ENRICH_LIMIT = 8;
/**
* Best-effort: fill in `stars` / `createdAt` for entries that came from a
* plain manifest (they carry a repo URL but no sort metadata), so the whole
* merged list can be sorted by stars or by publish date. Entries already
* carrying metadata (repo sources / discovery) and non-repo URLs are skipped;
* failures are silent — the entry just sorts to the end.
* @param entries - the merged entry list (mutated in place).
*/
async function enrichEntryMetadata(entries) {
	const targets = entries.filter((entry) => entry.stars === void 0 && entry.createdAt === void 0 && GITHUB_REPO_URL.test(entry.repoUrl)).slice(0, ENRICH_LIMIT);
	await Promise.allSettled(targets.map(async (entry) => {
		const match = GITHUB_REPO_URL.exec(entry.repoUrl);
		if (match === null || match[1] === void 0 || match[2] === void 0) return;
		try {
			const response = await fetch(`${GITHUB_API}/repos/${match[1]}/${match[2]}`, { headers: { Accept: "application/vnd.github+json" } });
			if (!response.ok) return;
			const meta = await response.json();
			if (typeof meta.stargazers_count === "number") entry.stars = meta.stargazers_count;
			if (typeof meta.created_at === "string") entry.createdAt = meta.created_at;
		} catch {}
	}));
}

//#endregion
//#region src/client/marketplace/controller.ts
/** Resolve one configured source into entries (repo sources probe then fall back). */
async function resolveSource(source) {
	if (source.kind === "manifest") return fetchMarketplaceManifest(source.url);
	for (const url of source.probes) {
		const result = await fetchMarketplaceManifest(url);
		if (result.ok) return result;
	}
	return fetchRepoEntry(source.owner, source.repo);
}
/** Merge entry lists, deduping by id (first occurrence wins). */
function mergeEntries(target, extra) {
	const seen = new Set(target.map((entry) => entry.id));
	for (const entry of extra) {
		if (seen.has(entry.id)) continue;
		seen.add(entry.id);
		target.push(entry);
	}
}
/** Bridges the catalog + inventory + clipboard onto the tab. */
var MarketplaceController = class {
	store;
	/**
	* @param listInstalled - resolves installed npm package names (Host inventory).
	* @param getSources - resolves the configured sources at refresh time (read
	*   lazily so a late-resolving settings scope is picked up).
	* @param getDiscoverGitHub - whether GitHub auto-discovery is enabled.
	* @param getSort - the discovery sort ('stars' | 'date').
	* @param getLimit - how many discovered entries to show.
	*/
	constructor(listInstalled, getSources, getDiscoverGitHub, getSort, getLimit) {
		this.listInstalled = listInstalled;
		this.getSources = getSources;
		this.getDiscoverGitHub = getDiscoverGitHub;
		this.getSort = getSort;
		this.getLimit = getLimit;
		this.store = createSnapshotStore({
			entries: BUNDLED_MARKETPLACE,
			source: "bundled",
			installed: new Set(),
			copiedId: null,
			copyFailedId: null,
			loading: true,
			refreshing: false,
			error: null,
			discoveredTotal: null,
			sort: "stars",
			limit: 30
		});
		this.refreshInstalled();
		this.refreshRemote();
	}
	/** Fetch every source, merge the results, then merge GitHub discovery. */
	async refreshRemote() {
		const sources = this.getSources();
		const discover = this.getDiscoverGitHub();
		const sort = this.getSort();
		const limit = this.getLimit();
		this.store.update((state$2) => {
			state$2.refreshing = true;
			state$2.error = null;
			state$2.sort = sort;
			state$2.limit = limit;
		});
		const settled = await Promise.allSettled(sources.map((source) => resolveSource(source)));
		const merged = [];
		const attempts = [];
		for (let index = 0; index < settled.length; index += 1) {
			const source = sources[index];
			const result = settled[index];
			if (source === void 0 || result === void 0) continue;
			if (result.status === "fulfilled" && result.value.ok) mergeEntries(merged, result.value.entries);
			else if (result.status === "fulfilled" && !result.value.ok) attempts.push({
				url: source.label,
				failure: result.value.failure
			});
			else attempts.push({
				url: source.label,
				failure: { code: "network" }
			});
		}
		let discoveryFailure = null;
		let discoveredTotal = null;
		if (discover) {
			const result = await discoverGitHubPlugins(sort, limit);
			if (result.ok) {
				mergeEntries(merged, result.entries);
				discoveredTotal = result.total;
			} else discoveryFailure = result.failure;
		}
		await enrichEntryMetadata(merged);
		if (sort === "stars") merged.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || a.name.localeCompare(b.name));
		else merged.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "") || a.name.localeCompare(b.name));
		this.store.update((state$2) => {
			state$2.entries = merged.length > 0 ? merged : BUNDLED_MARKETPLACE;
			state$2.source = merged.length > 0 ? "remote" : "bundled";
			state$2.refreshing = false;
			state$2.loading = false;
			state$2.discoveredTotal = discoveredTotal;
			if (merged.length === 0) {
				if (discoveryFailure !== null) attempts.push({
					url: "GitHub 发现 (topic:dsh-plugin)",
					failure: discoveryFailure
				});
				state$2.error = attempts.length > 0 ? { attempts } : null;
			} else state$2.error = null;
		});
	}
	/** Re-project the Host inventory's installed package names. */
	async refreshInstalled() {
		const installed = new Set(await this.listInstalled());
		this.store.update((state$2) => {
			state$2.installed = installed;
		});
	}
	/** Refresh both the catalog and the installed projection (the tab's button + config sync). */
	refresh() {
		this.refreshRemote();
		this.refreshInstalled();
	}
	/** One-click install: copy the insert YAML to the clipboard (paste into the watched profile patch). */
	async install(entry) {
		let copied = true;
		try {
			await navigator.clipboard.writeText(entry.installYaml);
		} catch {
			copied = false;
		}
		this.store.update((state$2) => {
			state$2.copiedId = copied ? entry.id : null;
			state$2.copyFailedId = copied ? null : entry.id;
		});
		this.refreshInstalled();
		return copied;
	}
	/** Wire the controller: expose the tab face. */
	mount() {
		return {
			hooks: { marketplace: this.store },
			install: (entry) => this.install(entry),
			refresh: () => this.refresh()
		};
	}
};

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\marketplace\MarketplaceTab.module.css.mjs
const css$7 = ".MarketplaceTab_section{display:flex;flex-direction:column;gap:12px}.MarketplaceTab_heading{margin:0;font-size:16px;line-height:24px;font-weight:600}.MarketplaceTab_intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.MarketplaceTab_toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px}.MarketplaceTab_source{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.MarketplaceTab_toolbarRight{display:flex;align-items:center;gap:8px}.MarketplaceTab_selector{height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:28px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.MarketplaceTab_selector:hover{background:var(--dsw-alias-interactive-bg-hover)}.MarketplaceTab_chevron{flex:none;color:var(--dsw-alias-label-tertiary)}.MarketplaceTab_refresh{height:28px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:28px;cursor:pointer}.MarketplaceTab_refresh:hover{background:var(--dsw-alias-interactive-bg-hover)}.MarketplaceTab_list{display:flex;flex-direction:column;gap:10px}.MarketplaceTab_card{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:color-mix(in srgb,var(--dsw-alias-bg-base) 78%,transparent)}.MarketplaceTab_body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px}.MarketplaceTab_nameRow{display:flex;align-items:center;gap:8px}.MarketplaceTab_name{font-size:14px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}.MarketplaceTab_badge{flex:none;padding:1px 8px;border-radius:999px;font-size:11px;line-height:18px;color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent)}.MarketplaceTab_pkg{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}.MarketplaceTab_description{font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.MarketplaceTab_hint{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}.MarketplaceTab_actions{flex:none;display:flex;flex-direction:column;align-items:stretch;gap:6px}.MarketplaceTab_github{height:26px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:26px;text-decoration:none;text-align:center;cursor:pointer}.MarketplaceTab_github:hover{background:var(--dsw-alias-interactive-bg-hover)}.MarketplaceTab_install{height:28px;padding:0 14px;border:none;border-radius:7px;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);font-size:12px;line-height:28px;cursor:pointer}.MarketplaceTab_install:hover{background:var(--dsw-alias-button-primary-hover)}.MarketplaceTab_installInstalled{background:none;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-state-success-primary);cursor:default}.MarketplaceTab_copied{color:var(--dsw-alias-state-success-primary)}.MarketplaceTab_error{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid var(--dsw-alias-state-warn-primary);border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent)}.MarketplaceTab_errorTitle{margin:0;font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-state-warn-primary)}.MarketplaceTab_errorHint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}.MarketplaceTab_errorList{margin:2px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}.MarketplaceTab_errorItem{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:11px;line-height:16px}.MarketplaceTab_errorUrl{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-tertiary)}.MarketplaceTab_errorCode{flex:none;color:var(--dsw-alias-label-secondary)}.MarketplaceTab_installFallback{display:flex;flex-direction:column;gap:4px}.MarketplaceTab_copyFailed{color:var(--dsw-alias-state-warn-primary)}.MarketplaceTab_installYaml{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);color:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code, monospace);font-size:11px;line-height:16px;resize:vertical}.MarketplaceTab_skeleton{display:flex;flex-direction:column;gap:10px}.MarketplaceTab_skeletonRow{height:72px;border-radius:var(--dsu-radius, 12px);background:linear-gradient(90deg,var(--dsw-alias-bg-module-platform) 25%,color-mix(in srgb,var(--dsw-alias-bg-module-platform) 60%,var(--dsw-alias-bg-base)) 50%,var(--dsw-alias-bg-module-platform) 75%);background-size:200% 100%;animation:MarketplaceTab_dsuSkeleton 1.4s ease-in-out infinite}@keyframes MarketplaceTab_dsuSkeleton{0%{background-position:200% 0}to{background-position:-200% 0}}@media(prefers-reduced-motion:reduce){.MarketplaceTab_skeletonRow{animation:none}}@media(max-width:560px){.MarketplaceTab_toolbar{flex-wrap:wrap}.MarketplaceTab_card{flex-direction:column}.MarketplaceTab_actions{flex-direction:row;align-self:stretch}}";
const tagId$7 = "@linrx-223/dsh-messy-ui/MarketplaceTab.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$7) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$7;
	tag.textContent = css$7;
	document.head.appendChild(tag);
}
var MarketplaceTab_default = {
	section: "MarketplaceTab_section",
	heading: "MarketplaceTab_heading",
	intro: "MarketplaceTab_intro",
	toolbar: "MarketplaceTab_toolbar",
	source: "MarketplaceTab_source",
	toolbarRight: "MarketplaceTab_toolbarRight",
	selector: "MarketplaceTab_selector",
	chevron: "MarketplaceTab_chevron",
	refresh: "MarketplaceTab_refresh",
	list: "MarketplaceTab_list",
	card: "MarketplaceTab_card",
	body: "MarketplaceTab_body",
	nameRow: "MarketplaceTab_nameRow",
	name: "MarketplaceTab_name",
	badge: "MarketplaceTab_badge",
	pkg: "MarketplaceTab_pkg",
	description: "MarketplaceTab_description",
	hint: "MarketplaceTab_hint",
	actions: "MarketplaceTab_actions",
	github: "MarketplaceTab_github",
	install: "MarketplaceTab_install",
	installInstalled: "MarketplaceTab_installInstalled",
	copied: "MarketplaceTab_copied",
	error: "MarketplaceTab_error",
	errorTitle: "MarketplaceTab_errorTitle",
	errorHint: "MarketplaceTab_errorHint",
	errorList: "MarketplaceTab_errorList",
	errorItem: "MarketplaceTab_errorItem",
	errorUrl: "MarketplaceTab_errorUrl",
	errorCode: "MarketplaceTab_errorCode",
	installFallback: "MarketplaceTab_installFallback",
	copyFailed: "MarketplaceTab_copyFailed",
	installYaml: "MarketplaceTab_installYaml",
	skeleton: "MarketplaceTab_skeleton",
	skeletonRow: "MarketplaceTab_skeletonRow",
	dsuSkeleton: "MarketplaceTab_dsuSkeleton"
};

//#endregion
//#region src/client/marketplace/MarketplaceTab.tsx
/** Selectable discovery counts. */
const DISCOVER_LIMITS = [
	10,
	20,
	30,
	50
];
/**
* Render the marketplace tab content.
* @param props - composed slot props + injected controller face.
* @returns the tab element tree.
*/
function MarketplaceTab({ t, useMarketplace, install, refresh, setDiscoverSort, setDiscoverLimit }) {
	const state$2 = useMarketplace((value) => value);
	const translator = t;
	const [flash, setFlash] = (0, react.useState)(null);
	const [sortOpen, setSortOpen] = (0, react.useState)(false);
	const [limitOpen, setLimitOpen] = (0, react.useState)(false);
	(0, react.useEffect)(() => {
		if (state$2.copiedId === null) return;
		setFlash(state$2.copiedId);
		const timer = setTimeout(() => setFlash(null), 2500);
		return () => clearTimeout(timer);
	}, [state$2.copiedId]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: MarketplaceTab_default.section,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
				className: MarketplaceTab_default.heading,
				children: translator("title")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: MarketplaceTab_default.intro,
				children: translator("intro")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: MarketplaceTab_default.toolbar,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: MarketplaceTab_default.source,
					children: [
						translator("sourceLabel"),
						translator(state$2.source === "remote" ? "source.remote" : "source.bundled"),
						state$2.discoveredTotal !== null && ` · ${translator("totalLabel")}${state$2.discoveredTotal}`
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MarketplaceTab_default.toolbarRight,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
							open: sortOpen,
							onClose: () => {
								setSortOpen(false);
							},
							items: [{
								id: "stars",
								label: translator("sort.stars")
							}, {
								id: "date",
								label: translator("sort.date")
							}],
							selectedId: state$2.sort,
							onSelect: (id) => {
								setSortOpen(false);
								if (id === "stars" || id === "date") setDiscoverSort(id);
							},
							align: "end",
							portal: true,
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: MarketplaceTab_default.selector,
								"aria-label": translator("sort"),
								"aria-haspopup": "menu",
								"aria-expanded": sortOpen,
								onClick: () => {
									setSortOpen((value) => !value);
								},
								children: [translator(state$2.sort === "date" ? "sort.date" : "sort.stars"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: MarketplaceTab_default.chevron })]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
							open: limitOpen,
							onClose: () => {
								setLimitOpen(false);
							},
							items: DISCOVER_LIMITS.map((count) => ({
								id: String(count),
								label: translator("limitOption", { n: count })
							})),
							selectedId: String(state$2.limit),
							onSelect: (id) => {
								setLimitOpen(false);
								const count = Number(id);
								if (Number.isFinite(count)) setDiscoverLimit(count);
							},
							align: "end",
							portal: true,
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: MarketplaceTab_default.selector,
								"aria-label": translator("limit"),
								"aria-haspopup": "menu",
								"aria-expanded": limitOpen,
								onClick: () => {
									setLimitOpen((value) => !value);
								},
								children: [String(state$2.limit), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: MarketplaceTab_default.chevron })]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: MarketplaceTab_default.refresh,
							onClick: refresh,
							disabled: state$2.refreshing,
							children: state$2.refreshing ? translator("refreshing") : translator("refresh")
						})
					]
				})]
			}),
			state$2.error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: MarketplaceTab_default.error,
				role: "alert",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: MarketplaceTab_default.errorTitle,
						children: translator("error")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: MarketplaceTab_default.errorHint,
						children: translator("errorHint")
					}),
					state$2.error.attempts.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: MarketplaceTab_default.errorList,
						children: state$2.error.attempts.map((attempt, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: MarketplaceTab_default.errorItem,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: MarketplaceTab_default.errorUrl,
								children: attempt.url
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: MarketplaceTab_default.errorCode,
								children: [translator(attempt.failure.code === "network" ? "errorNetwork" : attempt.failure.code === "http" ? "errorHttp" : "errorInvalid"), attempt.failure.code === "http" && "status" in attempt.failure ? ` (${attempt.failure.status})` : ""]
							})]
						}, `${attempt.url}-${index}`))
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: MarketplaceTab_default.list,
				children: state$2.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MarketplaceTab_default.skeleton,
					"aria-busy": "true",
					"aria-label": translator("loading"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: MarketplaceTab_default.skeletonRow }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: MarketplaceTab_default.skeletonRow }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: MarketplaceTab_default.skeletonRow })
					]
				}) : state$2.entries.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: MarketplaceTab_default.intro,
					children: translator("empty")
				}) : state$2.entries.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MarketplaceCard, {
					entry,
					installed: state$2.installed.has(entry.package),
					copied: flash === entry.id,
					copyFailed: state$2.copyFailedId === entry.id,
					t: translator,
					onInstall: install
				}, entry.id))
			})
		]
	});
}
/** One marketplace card. */
function MarketplaceCard({ entry, installed, copied, copyFailed, t, onInstall }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: MarketplaceTab_default.card,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: MarketplaceTab_default.body,
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MarketplaceTab_default.nameRow,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: MarketplaceTab_default.name,
						children: entry.name
					}), installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: MarketplaceTab_default.badge,
						children: t("installed")
					})]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: MarketplaceTab_default.pkg,
					children: entry.package
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: MarketplaceTab_default.description,
					children: entry.description
				}),
				copied && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: `${MarketplaceTab_default.hint} ${MarketplaceTab_default.copied}`,
					children: t("copied")
				}),
				copyFailed && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MarketplaceTab_default.installFallback,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: `${MarketplaceTab_default.hint} ${MarketplaceTab_default.copyFailed}`,
						children: t("copyFailed")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						className: MarketplaceTab_default.installYaml,
						"aria-label": t("installYaml"),
						readOnly: true,
						rows: Math.min(8, entry.installYaml.split("\n").length + 1),
						value: entry.installYaml,
						onFocus: (event) => event.currentTarget.select()
					})]
				}),
				!installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: MarketplaceTab_default.hint,
					children: t("installHint")
				})
			]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: MarketplaceTab_default.actions,
			children: [entry.repoUrl !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				className: MarketplaceTab_default.github,
				href: entry.repoUrl,
				target: "_blank",
				rel: "noreferrer",
				children: t("openOnGitHub")
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: installed ? `${MarketplaceTab_default.install} ${MarketplaceTab_default.installInstalled}` : MarketplaceTab_default.install,
				disabled: installed,
				onClick: () => onInstall(entry),
				children: copied ? t("copied") : installed ? t("installed") : t("install")
			})]
		})]
	});
}

//#endregion
//#region src/client/history/history-locales.ts
/** Copy for the conversation-history strip, its toggle, and the General-settings row. */
/** Dictionary namespace owned by the history surface. */
const HISTORY_NS = "ui-custom.history";
/** Simplified Chinese copy. */
const zh$3 = {
	title: "历史记录",
	open: "历史",
	close: "关闭",
	noText: "（无文本）",
	jumpSegment: "跳转到该段对话",
	positionTitle: "历史条位置",
	positionDesc: "选择侧边历史条的位置；选择「关闭」后不显示历史条。",
	positionLeft: "左侧",
	positionRight: "右侧",
	positionOff: "关闭",
	limitTitle: "历史记录条数",
	limitDesc: "侧边历史条显示最近多少条记录；「全部」显示完整历史。",
	limit5: "最近 5 条",
	limit10: "最近 10 条",
	limit20: "最近 20 条",
	limitAll: "全部",
	justNow: "刚刚",
	minutes: "{n} 分钟前",
	hours: "{n} 小时前",
	days: "{n} 天前",
	date: "{m}月{d}日"
};
/** English copy. */
const en$3 = {
	title: "History",
	open: "History",
	close: "Close",
	noText: "(no text)",
	jumpSegment: "Jump to this conversation segment",
	positionTitle: "History bar position",
	positionDesc: "Choose where the side history bar sits; \"Off\" hides it.",
	positionLeft: "Left",
	positionRight: "Right",
	positionOff: "Off",
	limitTitle: "History bar count",
	limitDesc: "How many recent records the side history bar shows; \"All\" shows the full history.",
	limit5: "Last 5",
	limit10: "Last 10",
	limit20: "Last 20",
	limitAll: "All",
	justNow: "just now",
	minutes: "{n}m ago",
	hours: "{n}h ago",
	days: "{n}d ago",
	date: "{m}/{d}"
};

//#endregion
//#region src/client/history/turns.ts
/** Preview length cap before ellipsis. */
const PREVIEW_LIMIT = 60;
/** Read a text block's text defensively. Content blocks carry `type: 'text'`,
* assistant blocks carry `kind: 'text'` — accept both shapes. */
function blockText(block) {
	if (typeof block !== "object" || block === null) return null;
	const candidate = block;
	const isText = candidate.type === "text" || candidate.kind === "text";
	return isText && typeof candidate.text === "string" ? candidate.text : null;
}
/** Join block texts into one whitespace-normalized preview, capped + ellipsized. */
function joinPreview(chunks) {
	const text = chunks.map(blockText).filter((chunk) => chunk !== null).join(" ").replace(/\s+/g, " ").trim();
	return text.length > PREVIEW_LIMIT ? `${text.slice(0, PREVIEW_LIMIT)}…` : text;
}
/**
* First text preview of a chat node payload: user/steering messages carry
* `content` blocks, assistant messages carry `blocks`. Everything else reads
* as ''. Structural narrowing only — never throws on unknown payload shapes.
*/
function previewOfNode(kind, data) {
	if (typeof data !== "object" || data === null) return "";
	const payload = data;
	if (kind === "user" || kind === "steering") return Array.isArray(payload.content) ? joinPreview(payload.content) : "";
	if (kind === "assistant") return Array.isArray(payload.blocks) ? joinPreview(payload.blocks) : "";
	return "";
}
/** The turn number a node belongs to, from its engine location ('' path = none). */
function nodeTurn(node) {
	const location = node.location;
	if (typeof location !== "object" || location === null) return void 0;
	const loc = location;
	if (loc.kind !== "turn" && loc.kind !== "step") return void 0;
	const turn = loc.turn?.turn;
	return typeof turn === "number" ? turn : void 0;
}
/**
* Build the mounted history list from a Chat snapshot. Rows open at
* user/steering messages; the turn start time (when resolvable) rides along.
* Only nodes currently mounted in the window are listed — older paginated
* history is reachable through the window pager (see HistoryStrip).
*/
function buildTurns(snapshot) {
	const turns = [];
	for (const key of snapshot.order) {
		const node = snapshot.nodes.get(key);
		if (node === void 0) continue;
		if (node.kind !== "user" && node.kind !== "steering") continue;
		const turnNumber = nodeTurn(node);
		const time = turnNumber === void 0 ? void 0 : snapshot.legacy.turnTimings.get(turnNumber)?.startTime;
		turns.push({
			key,
			index: turns.length + 1,
			question: previewOfNode(node.kind, node.data),
			time,
			turn: turnNumber
		});
	}
	return turns;
}
/**
* The strip's visible turns: the recent-turns limit applied to the
* NON-pinned turns, with every pinned turn merged back at its natural
* position (pinned turns ignore the count limit). A zero limit shows all
* turns. The result keeps the window's chronological order.
* @param turns - all mounted turns (in window order).
* @param limit - recent-turns count (0 = show all).
* @param pinned - pinned turn numbers for the current session.
* @returns the visible turns, in window order.
*/
function mergeVisibleTurns(turns, limit, pinned) {
	if (limit <= 0) return [...turns];
	const pinnedTurns = turns.filter((turn) => turn.turn !== void 0 && pinned.has(turn.turn));
	const rest = turns.filter((turn) => turn.turn === void 0 || !pinned.has(turn.turn));
	return [...pinnedTurns, ...rest.slice(-limit)].sort((a, b) => a.index - b.index);
}
/** Locate the mounted chat row for a node key (opaque engine key). */
function findAnchorRow(key) {
	for (const row of document.querySelectorAll("[data-chat-anchor-key]")) if (row.dataset.chatAnchorKey === key) return row;
	return null;
}
/**
* Smoothly scroll the conversation to a turn and flash a transient accent
* marker on its row. No-op when the row is not mounted (paged out).
* @param key - the turn's chat node key.
*/
function jumpToTurn(key) {
	const row = findAnchorRow(key);
	if (row === null) return;
	row.scrollIntoView({
		behavior: "smooth",
		block: "start"
	});
	const previousShadow = row.style.boxShadow;
	row.style.transition = "box-shadow 240ms ease";
	row.style.boxShadow = "inset 3px 0 0 0 var(--dsu-accent, var(--dsw-alias-brand-primary))";
	window.setTimeout(() => {
		row.style.boxShadow = previousShadow;
		row.style.transition = "";
	}, 1600);
}
/**
* Pick the turn the reader is currently in: the last turn whose chat row top
* has scrolled past the reading offset (below the app header). Falls back to
* the topmost mounted row when none has reached the offset, so the history
* always highlights one row while the conversation is on screen.
* @param keys - turn keys, in history order.
* @returns the current turn key, or null when no turn row is mounted.
*/
function currentTurnKey(keys) {
	const OFFSET = 120;
	const byKey = new Map();
	for (const row of document.querySelectorAll("[data-chat-anchor-key]")) {
		const key = row.dataset.chatAnchorKey;
		if (key !== void 0) byKey.set(key, row);
	}
	let current = null;
	let topmost = null;
	for (const key of keys) {
		const row = byKey.get(key);
		if (row === void 0) continue;
		const top = row.getBoundingClientRect().top;
		if (topmost === null || top < topmost.top) topmost = {
			key,
			top
		};
		if (top <= OFFSET) current = key;
	}
	return current ?? topmost?.key ?? null;
}
/** Format a turn start time as a compact relative label (locale-aware). */
function formatRelativeTime(epochMs, copy, now = Date.now()) {
	const diff = now - epochMs;
	const minute = 6e4;
	const hour = 60 * minute;
	const day = 24 * hour;
	if (diff < minute) return copy.justNow;
	if (diff < hour) return copy.minutes.replace("{n}", String(Math.max(1, Math.floor(diff / minute))));
	if (diff < day) return copy.hours.replace("{n}", String(Math.floor(diff / hour)));
	if (diff < 7 * day) return copy.days.replace("{n}", String(Math.floor(diff / day)));
	const date = new Date(epochMs);
	return copy.date.replace("{m}", String(date.getMonth() + 1)).replace("{d}", String(date.getDate()));
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\history\HistoryStrip.module.css.mjs
const css$6 = ".HistoryStrip_strip{position:fixed;top:50%;translate:0 -50%;z-index:50;display:flex;flex-direction:column;gap:5px;padding:8px 2px;pointer-events:none;background:transparent;border:none;box-shadow:none;max-height:calc(100vh - 32px);overflow-y:auto;overflow-x:hidden;scrollbar-width:none}.HistoryStrip_strip::-webkit-scrollbar{display:none}.HistoryStrip_stripRight{right:12px;align-items:flex-end}.HistoryStrip_stripLeft{left:12px;align-items:flex-start}.HistoryStrip_bar{flex:none;height:5px;border:none;border-radius:3px;background:var(--dsw-alias-border-l2);cursor:pointer;pointer-events:auto;transition:width .2s cubic-bezier(.2,.7,.3,1.1),background .2s ease}.HistoryStrip_bar:focus-visible{outline:2px solid var(--dsu-accent, var(--dsw-alias-brand-primary));outline-offset:2px}.HistoryStrip_barPinned{background:color-mix(in srgb,var(--dsu-accent, var(--dsw-alias-brand-primary)) 25%,transparent);box-shadow:inset 0 0 0 1.5px var(--dsu-accent, var(--dsw-alias-brand-primary))}.HistoryStrip_barActive{background:color-mix(in srgb,var(--dsu-accent, var(--dsw-alias-brand-primary)) 55%,transparent)}.HistoryStrip_barPeak{background:var(--dsu-accent, var(--dsw-alias-brand-primary))}.HistoryStrip_barNear{background:color-mix(in srgb,var(--dsu-accent, var(--dsw-alias-brand-primary)) 50%,transparent)}.HistoryStrip_barFar{background:color-mix(in srgb,var(--dsu-accent, var(--dsw-alias-brand-primary)) 28%,transparent)}.HistoryStrip_tooltip{position:fixed;right:64px;transform:translateY(-50%);z-index:60;display:flex;align-items:center;gap:7px;width:220px;padding:7px 11px;border-radius:8px;background:color-mix(in srgb,var(--dsu-accent, var(--dsw-alias-brand-primary)) 6%,var(--dsw-alias-bg-overlay));border:1px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-shadow-lv3);pointer-events:none;animation:HistoryStrip_dshTooltipInRight .16s ease}.HistoryStrip_tooltipLeft{right:auto;animation:HistoryStrip_dshTooltipInLeft .16s ease}@keyframes HistoryStrip_dshTooltipInRight{0%{opacity:0;transform:translateY(-50%) translate(4px)}to{opacity:1;transform:translateY(-50%) translate(0)}}@keyframes HistoryStrip_dshTooltipInLeft{0%{opacity:0;transform:translateY(-50%) translate(-4px)}to{opacity:1;transform:translateY(-50%) translate(0)}}.HistoryStrip_tooltipDot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsu-accent, var(--dsw-alias-brand-primary))}.HistoryStrip_tooltipText{flex:1;min-width:0;font-size:12px;line-height:17px;color:var(--dsw-alias-label-primary)}.HistoryStrip_tooltipQuestion{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical}.HistoryStrip_tooltipTime{display:block;margin-top:2px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}@media(max-height:640px){.HistoryStrip_strip{gap:3px;padding:4px 2px}.HistoryStrip_bar{height:4px}}";
const tagId$6 = "@linrx-223/dsh-messy-ui/HistoryStrip.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$6) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$6;
	tag.textContent = css$6;
	document.head.appendChild(tag);
}
var HistoryStrip_default = {
	strip: "HistoryStrip_strip",
	stripRight: "HistoryStrip_stripRight",
	stripLeft: "HistoryStrip_stripLeft",
	bar: "HistoryStrip_bar",
	barPinned: "HistoryStrip_barPinned",
	barActive: "HistoryStrip_barActive",
	barPeak: "HistoryStrip_barPeak",
	barNear: "HistoryStrip_barNear",
	barFar: "HistoryStrip_barFar",
	tooltip: "HistoryStrip_tooltip",
	dshTooltipInRight: "HistoryStrip_dshTooltipInRight",
	tooltipLeft: "HistoryStrip_tooltipLeft",
	dshTooltipInLeft: "HistoryStrip_dshTooltipInLeft",
	tooltipDot: "HistoryStrip_tooltipDot",
	tooltipText: "HistoryStrip_tooltipText",
	tooltipQuestion: "HistoryStrip_tooltipQuestion",
	tooltipTime: "HistoryStrip_tooltipTime"
};

//#endregion
//#region src/client/history/HistoryStrip.tsx
/** Bar width % by distance from the hovered bar (the wave silhouette). */
const WAVE_WIDTH = {
	0: 100,
	1: 62,
	2: 40,
	3: 24
};
/** Idle width % — the active turn is slightly longer than the rest. */
const IDLE_CURRENT = 68;
const IDLE_REST = 34;
/** Strip width in px (bars are % of it). */
const STRIP_WIDTH = 60;
/** Edge margin from the conversation's edge (both sides). */
const EDGE_MARGIN = 12;
/** Tooltip gap from the strip's inner edge. */
const TOOLTIP_GAP = 8;
/** Tooltip width (kept in sync with the CSS) for the horizontal clamp. */
const TOOLTIP_WIDTH = 220;
/**
* Max turns the strip ever pages for: strip height ÷ bar pitch is ~100 bars
* on a tall viewport, beyond which each bar is sub-pixel (and not separately
* clickable). Capping the pager here bounds the "all" load to a handful of
* loadOlder rounds instead of the whole conversation — the startup-jank fix.
*/
const MAX_STRIP_TURNS = 120;
/** Delay between full-history pager batches (keeps a refresh smooth). */
const THROTTLE_MS = 300;
/** Max older-history batches auto-loaded per mount (safety net; the turn cap usually stops earlier). */
const MAX_BATCHES = 24;
/**
* Render the wave history strip for the current session.
* @param props - framework session hooks + injected close/pager actions + locale.
*/
function HistoryStrip({ useSession, loadOlder, sessionId, useHistoryLimit, useHistoryPosition, usePinnedTurns, t }) {
	const chat = useSession((s) => s.chat);
	const blank = useSession((s) => s.blank);
	const openState = useSession((s) => s.openState);
	const hasMore = useSession((s) => s.hasMore);
	const loadingOlder = useSession((s) => s.loadingOlder);
	const limitScope = useHistoryLimit((value) => value);
	const historyLimit = limitScope?.value?.historyLimit ?? DEFAULT_HISTORY_LIMIT;
	const positionScope = useHistoryPosition((value) => value);
	const position = positionScope?.value?.historyPosition ?? DEFAULT_HISTORY_POSITION;
	const pinnedScope = usePinnedTurns((value) => value);
	const pinnedNumbers = (0, react.useMemo)(() => {
		const set = new Set();
		for (const turn of pinnedScope?.value?.pinnedTurns?.[sessionId] ?? []) set.add(turn);
		return set;
	}, [pinnedScope, sessionId]);
	const allTurns = (0, react.useMemo)(() => blank || position === "off" ? [] : buildTurns(chat), [
		chat,
		blank,
		position
	]);
	const turns = (0, react.useMemo)(() => mergeVisibleTurns(allTurns, historyLimit, pinnedNumbers), [
		allTurns,
		historyLimit,
		pinnedNumbers
	]);
	const [activeKey, setActiveKey] = (0, react.useState)(null);
	const [hovered, setHovered] = (0, react.useState)(null);
	const [tooltipY, setTooltipY] = (0, react.useState)(0);
	const loadOlderRef = (0, react.useRef)(loadOlder);
	loadOlderRef.current = loadOlder;
	const loadedBatches = (0, react.useRef)(0);
	const stripRef = (0, react.useRef)(null);
	const [conversationLeft, setConversationLeft] = (0, react.useState)(null);
	(0, react.useLayoutEffect)(() => {
		const el = stripRef.current;
		if (el === null) return;
		let frame = el;
		while (frame !== null && frame.style.gridTemplateColumns === "") frame = frame.parentElement;
		if (frame === null) return;
		const measure = () => {
			const sidebar = frame?.children[0];
			if (sidebar === void 0) return;
			const width = sidebar.getBoundingClientRect().width;
			setConversationLeft((previous) => previous !== null && Math.abs(previous - width) <= 1 ? previous : width);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(frame);
		return () => observer.disconnect();
	}, [
		position,
		blank,
		turns.length === 0
	]);
	const target = historyLimit > 0 ? Math.min(historyLimit, MAX_STRIP_TURNS) : MAX_STRIP_TURNS;
	const unpinnedCount = (0, react.useMemo)(() => allTurns.filter((turn) => turn.turn === void 0 || !pinnedNumbers.has(turn.turn)).length, [allTurns, pinnedNumbers]);
	const pinnedMissing = (0, react.useMemo)(() => {
		if (pinnedNumbers.size === 0) return false;
		const loaded = new Set();
		for (const turn of allTurns) if (turn.turn !== void 0) loaded.add(turn.turn);
		for (const turn of pinnedNumbers) if (!loaded.has(turn)) return true;
		return false;
	}, [allTurns, pinnedNumbers]);
	const pagerDone = unpinnedCount >= target && !pinnedMissing;
	(0, react.useEffect)(() => {
		if (position === "off") return;
		if (openState !== "open" || !hasMore || loadingOlder) return;
		if (pagerDone) return;
		if (loadedBatches.current >= MAX_BATCHES) return;
		const timer = setTimeout(() => {
			loadedBatches.current += 1;
			loadOlderRef.current();
		}, THROTTLE_MS);
		return () => clearTimeout(timer);
	}, [
		position,
		openState,
		hasMore,
		loadingOlder,
		pagerDone
	]);
	(0, react.useEffect)(() => {
		if (position === "off" || turns.length === 0) return;
		let raf = 0;
		const keys = turns.map((turn) => turn.key);
		const compute = () => {
			raf = 0;
			setActiveKey(currentTurnKey(keys));
		};
		const onScroll = () => {
			if (raf === 0) raf = requestAnimationFrame(compute);
		};
		compute();
		document.addEventListener("scroll", onScroll, true);
		window.addEventListener("resize", onScroll);
		return () => {
			document.removeEventListener("scroll", onScroll, true);
			window.removeEventListener("resize", onScroll);
			if (raf !== 0) cancelAnimationFrame(raf);
		};
	}, [turns, position]);
	if (blank || turns.length === 0 || position === "off") return null;
	const translator = t;
	const clearHover = () => setHovered(null);
	const leftAnchor = (conversationLeft ?? 0) + EDGE_MARGIN;
	const hoveredTurn = hovered !== null ? turns[hovered] : void 0;
	const relativeCopy = {
		justNow: translator("justNow"),
		minutes: translator("minutes"),
		hours: translator("hours"),
		days: translator("days"),
		date: translator("date")
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		ref: stripRef,
		className: `${HistoryStrip_default.strip} ${position === "left" ? HistoryStrip_default.stripLeft : HistoryStrip_default.stripRight}`,
		style: {
			width: STRIP_WIDTH,
			...position === "left" && conversationLeft !== null ? { left: leftAnchor } : {}
		},
		onMouseLeave: clearHover,
		children: [hovered !== null && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: `${HistoryStrip_default.tooltip} ${position === "left" ? HistoryStrip_default.tooltipLeft : ""}`,
			style: {
				top: Math.max(48, Math.min(tooltipY, window.innerHeight - 48)),
				...position === "left" && conversationLeft !== null ? { left: Math.min(leftAnchor + STRIP_WIDTH + TOOLTIP_GAP, window.innerWidth - TOOLTIP_WIDTH - 8) } : {}
			},
			role: "tooltip",
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: HistoryStrip_default.tooltipDot,
				"aria-hidden": true
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: HistoryStrip_default.tooltipText,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: HistoryStrip_default.tooltipQuestion,
					children: hoveredTurn?.question || translator("noText")
				}), hoveredTurn?.time !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: HistoryStrip_default.tooltipTime,
					children: formatRelativeTime(hoveredTurn.time, relativeCopy)
				}) : null]
			})]
		}), document.body), turns.map((turn, index) => {
			const isActive = activeKey === turn.key;
			const isPinned = turn.turn !== void 0 && pinnedNumbers.has(turn.turn);
			const width = hovered === null ? isActive ? IDLE_CURRENT : IDLE_REST : WAVE_WIDTH[Math.min(3, Math.abs(index - hovered))] ?? IDLE_REST;
			const level = hovered === null ? -1 : Math.min(3, Math.abs(index - hovered));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: [
					HistoryStrip_default.bar,
					isPinned ? HistoryStrip_default.barPinned : "",
					hovered !== null && level === 0 ? HistoryStrip_default.barPeak : "",
					hovered !== null && level === 1 ? HistoryStrip_default.barNear : "",
					hovered !== null && level === 2 ? HistoryStrip_default.barFar : "",
					isActive ? HistoryStrip_default.barActive : ""
				].filter(Boolean).join(" "),
				style: { width: `${width}%` },
				onMouseEnter: (event) => {
					setHovered(index);
					setTooltipY(event.currentTarget.getBoundingClientRect().top);
				},
				onFocus: (event) => {
					setHovered(index);
					setTooltipY(event.currentTarget.getBoundingClientRect().top);
				},
				onBlur: clearHover,
				onClick: () => jumpToTurn(turn.key),
				"aria-current": isActive ? "true" : void 0,
				"aria-label": `${translator("jumpSegment")} ${index + 1}${turn.question !== "" ? ` · ${turn.question}` : ""}`
			}, turn.key);
		})]
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\settings\SettingsRow.module.css.mjs
const css$5 = ".SettingsRow_row{display:flex;align-items:center;gap:8px;padding:16px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}.SettingsRow_rowText{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;padding-right:48px}.SettingsRow_title{font-size:14px;font-weight:400;line-height:22px;color:var(--dsw-alias-label-primary)}.SettingsRow_desc{font-size:12px;font-weight:400;line-height:18px;color:var(--dsw-alias-label-tertiary)}.SettingsRow_selector{display:inline-flex;align-items:center;gap:12px;height:var(--dsu-control-h, 32px);padding:0 14px;border:none;border-radius:var(--dsu-pill-radius, 999px);background:var(--dsw-alias-bg-module-platform);font:inherit;font-size:var(--dsu-font-md, 13px);line-height:22px;color:var(--dsw-alias-label-primary);cursor:pointer}.SettingsRow_selector:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.SettingsRow_selector:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}.SettingsRow_chevron{flex:none}.SettingsRow_switch{flex:none;display:inline-flex;align-items:center}.SettingsRow_checkbox{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}.SettingsRow_skeleton{display:flex;flex-direction:column;gap:10px;padding:12px 0}.SettingsRow_skeletonRow{height:32px;border-radius:8px;background:linear-gradient(90deg,var(--dsw-alias-bg-module-platform) 25%,color-mix(in srgb,var(--dsw-alias-bg-module-platform) 60%,var(--dsw-alias-bg-base)) 50%,var(--dsw-alias-bg-module-platform) 75%);background-size:200% 100%;animation:SettingsRow_dsuSkeleton 1.4s ease-in-out infinite}@keyframes SettingsRow_dsuSkeleton{0%{background-position:200% 0}to{background-position:-200% 0}}@media(prefers-reduced-motion:reduce){.SettingsRow_skeletonRow{animation:none}}.SettingsRow_writeError{margin:0;padding:8px 10px;border-radius:8px;border:1px solid var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary)}.SettingsRow_srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}";
const tagId$5 = "@linrx-223/dsh-messy-ui/SettingsRow.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$5) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$5;
	tag.textContent = css$5;
	document.head.appendChild(tag);
}
var SettingsRow_default = {
	row: "SettingsRow_row",
	rowText: "SettingsRow_rowText",
	title: "SettingsRow_title",
	desc: "SettingsRow_desc",
	selector: "SettingsRow_selector",
	chevron: "SettingsRow_chevron",
	switch: "SettingsRow_switch",
	checkbox: "SettingsRow_checkbox",
	skeleton: "SettingsRow_skeleton",
	skeletonRow: "SettingsRow_skeletonRow",
	dsuSkeleton: "SettingsRow_dsuSkeleton",
	writeError: "SettingsRow_writeError",
	srOnly: "SettingsRow_srOnly"
};

//#endregion
//#region src/client/settings/SettingsRow.tsx
/**
* Render one settings row.
* @param props - row content.
* @returns the row element.
*/
function SettingsRow({ title, desc, children }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: SettingsRow_default.row,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: SettingsRow_default.rowText,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: SettingsRow_default.title,
				children: title
			}), desc !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: SettingsRow_default.desc,
				children: desc
			}) : null]
		}), children]
	});
}

//#endregion
//#region src/client/history/HistorySelectRow.tsx
/**
* Render one history selector row.
* @param props - row copy + options + selection.
* @returns the row element.
*/
function HistorySelectRow({ title, desc, options, value, fallbackLabel, onSelect }) {
	const [open, setOpen] = (0, react.useState)(false);
	const selectedLabel = options.find((option) => option.id === value)?.label ?? fallbackLabel;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
		title,
		desc,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
			open,
			onClose: () => {
				setOpen(false);
			},
			items: options.map((option) => ({
				id: option.id,
				label: option.label
			})),
			selectedId: value,
			onSelect: (id) => {
				setOpen(false);
				onSelect(id);
			},
			align: "end",
			portal: true,
			anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: SettingsRow_default.selector,
				"aria-haspopup": "menu",
				"aria-expanded": open,
				onClick: () => {
					setOpen((current) => !current);
				},
				children: [selectedLabel, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: SettingsRow_default.chevron })]
			})
		})
	});
}

//#endregion
//#region src/client/history/HistoryPositionRow.tsx
/** The selectable sides, in display order (the default is the middle one). */
const OPTIONS$1 = [
	{
		id: "left",
		label: "positionLeft"
	},
	{
		id: "right",
		label: "positionRight"
	},
	{
		id: "off",
		label: "positionOff"
	}
];
/**
* Render the history bar position selector.
* @param props - composed Settings slot props.
*/
function HistoryPositionRow({ useHistoryPosition, setHistoryPosition, t }) {
	const scope = useHistoryPosition((value) => value);
	const position = scope?.value?.historyPosition ?? DEFAULT_HISTORY_POSITION;
	const translator = t;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HistorySelectRow, {
		title: translator("positionTitle"),
		desc: translator("positionDesc"),
		options: OPTIONS$1.map((option) => ({
			id: option.id,
			label: translator(option.label)
		})),
		value: position,
		fallbackLabel: String(position),
		onSelect: (id) => {
			if (HISTORY_POSITIONS.includes(id)) setHistoryPosition(id);
		}
	});
}

//#endregion
//#region src/client/history/HistoryLimitRow.tsx
/** The selectable limits: 0 is the "all" sentinel. */
const OPTIONS = [
	{
		id: 5,
		label: "limit5"
	},
	{
		id: 10,
		label: "limit10"
	},
	{
		id: 20,
		label: "limit20"
	},
	{
		id: 0,
		label: "limitAll"
	}
];
/**
* Render the history bar count selector. Hidden entirely while the strip is
* turned off (historyPosition = 'off'); the hooks above stay ordered before
* the conditional return.
* @param props - composed Settings slot props.
*/
function HistoryLimitRow({ useHistoryLimit, setHistoryLimit, t }) {
	const scope = useHistoryLimit((value) => value);
	const position = scope?.value?.historyPosition ?? DEFAULT_HISTORY_POSITION;
	if (position === "off") return null;
	const limit = scope?.value?.historyLimit ?? DEFAULT_HISTORY_LIMIT;
	const translator = t;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HistorySelectRow, {
		title: translator("limitTitle"),
		desc: translator("limitDesc"),
		options: OPTIONS.map((option) => ({
			id: String(option.id),
			label: translator(option.label)
		})),
		value: String(limit),
		fallbackLabel: String(limit),
		onSelect: (id) => {
			const next = Number(id);
			if (Number.isFinite(next)) setHistoryLimit(next);
		}
	});
}

//#endregion
//#region src/client/pin/pin-locales.ts
/** Copy for the history-strip pin ("悬挂") action. */
/** Dictionary namespace owned by the pin entry. */
const PIN_NS = "pin";
/** Simplified Chinese copy. */
const zh$2 = {
	pin: "悬挂该段对话",
	pinActive: "取消悬挂"
};
/** English copy. */
const en$2 = {
	pin: "Pin this segment",
	pinActive: "Unpin"
};

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\pin\PinTurnAction.module.css.mjs
const css$4 = ".PinTurnAction_action{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:6px;border:none;border-radius:28px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}.PinTurnAction_action:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}.PinTurnAction_action[data-active]{color:var(--dsu-accent, var(--dsw-alias-brand-primary))}";
const tagId$4 = "@linrx-223/dsh-messy-ui/PinTurnAction.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$4) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$4;
	tag.textContent = css$4;
	document.head.appendChild(tag);
}
var PinTurnAction_default = { action: "PinTurnAction_action" };

//#endregion
//#region src/client/pin/PinTurnAction.tsx
/** A location-pin glyph (filled, matches the ic_ds_* icon chrome). */
function PinIcon({ size = 16, className }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
		width: size,
		height: size,
		className,
		viewBox: "0 0 24 24",
		fill: "none",
		xmlns: "http://www.w3.org/2000/svg",
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			fillRule: "evenodd",
			clipRule: "evenodd",
			d: "M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z",
			fill: "currentColor"
		})
	});
}
/**
* Render the pin toggle for one turn's assistant message.
* @param props - owner turn/message identity + injected scope face + locale.
*/
function PinTurnAction(props) {
	const { turn: ownerTurn, sessionId, usePosition, usePinnedTurns, togglePin, t } = props;
	const turn = typeof ownerTurn === "number" ? ownerTurn : -1;
	const positionScope = usePosition((value) => value);
	const position = positionScope?.value?.historyPosition ?? DEFAULT_HISTORY_POSITION;
	const pinnedScope = usePinnedTurns((value) => value);
	const pinned = (pinnedScope?.value?.pinnedTurns?.[sessionId] ?? []).includes(turn);
	if (position === "off") return null;
	const label = pinned ? t("pinActive") : t("pin");
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Tooltip, {
		label,
		side: "bottom",
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
			type: "button",
			className: PinTurnAction_default.action,
			"aria-label": label,
			"aria-pressed": pinned,
			"data-active": pinned || void 0,
			onClick: () => {
				togglePin(turn);
			},
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PinIcon, {})
		})
	});
}

//#endregion
//#region src/client/markdown/markdown-locales.ts
/** Copy for the Markdown-rendering toggle in General settings. */
/** Dictionary namespace owned by the user-markdown surface. */
const MARKDOWN_NS = "ui-custom.markdown";
/** Simplified Chinese copy. */
const zh$1 = {
	renderTitle: "Markdown 渲染",
	renderDesc: "你发送的消息以 Markdown 格式渲染（标题、列表、代码块等）；关闭后按纯文本显示。",
	imageAlt: "你发送的图片",
	imageError: "图片加载失败"
};
/** English copy. */
const en$1 = {
	renderTitle: "Markdown rendering",
	renderDesc: "Render the messages you send as Markdown (headings, lists, code blocks); off = plain text.",
	imageAlt: "Image you sent",
	imageError: "Image failed to load"
};

//#endregion
//#region src/client/markdown/MarkdownRenderRow.tsx
/**
* Render the Markdown-rendering toggle row.
* @param props - composed Settings slot props.
*/
function MarkdownRenderRow({ useMdRender, setRenderUserMarkdown, t }) {
	const scope = useMdRender((value) => value);
	const enabled = scope?.value?.renderUserMarkdown ?? false;
	const translator = t;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsRow, {
		title: translator("renderTitle"),
		desc: translator("renderDesc"),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
			className: SettingsRow_default.switch,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				type: "checkbox",
				className: SettingsRow_default.checkbox,
				"aria-label": translator("renderTitle"),
				checked: enabled,
				onChange: (event) => setRenderUserMarkdown(event.target.checked)
			})
		})
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\markdown\MarkdownRender.module.css.mjs
const css$3 = ".MarkdownRender_userRow{display:flex;flex-direction:column;align-items:flex-end;gap:6px}.MarkdownRender_userStack{display:flex;flex-direction:column;align-items:flex-end;gap:8px;min-width:0;max-width:min(525px,82%)}.MarkdownRender_bubble{max-width:100%;background:var(--dsw-specific-bubble-user, var(--dsw-specific-bubble));border-radius:var(--dsu-radius, 22px);box-shadow:var(--dsw-shadow-lv1);padding:10px 16px;font-size:16px;line-height:24px;color:var(--dsw-alias-label-primary)}.MarkdownRender_refChip{display:inline-block;margin:0 2px;padding:0 8px;border-radius:6px;background:color-mix(in srgb,var(--dsu-accent, var(--dsw-alias-brand-primary)) 16%,transparent);color:var(--dsw-alias-label-primary);font-size:.85em;line-height:1.6;white-space:nowrap;vertical-align:baseline}.MarkdownRender_imageGrid{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;max-width:100%}.MarkdownRender_imageItem{display:block;width:160px;height:120px;border-radius:var(--dsu-radius, 12px);object-fit:cover;background:var(--dsw-alias-bg-module-platform)}.MarkdownRender_imageLoading{opacity:.55}.MarkdownRender_imageError{display:flex;align-items:center;justify-content:center;padding:8px;border:1px dashed var(--dsw-alias-border-l3);color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;text-align:center;box-sizing:border-box}.MarkdownRender_actions{display:flex;align-items:center;gap:10px;height:28px}.MarkdownRender_timeStart{padding-right:12px;font-size:14px;line-height:24px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}@media(hover:hover){[data-time-hover-root] .MarkdownRender_timeStart{opacity:0;transition:opacity 80ms ease}[data-time-hover-root]:hover .MarkdownRender_timeStart,[data-time-hover-root]:focus-within .MarkdownRender_timeStart{opacity:1}}.MarkdownRender_action{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:6px;border:none;border-radius:28px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}.MarkdownRender_action:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}@media(max-width:560px){.MarkdownRender_userStack{max-width:100%}.MarkdownRender_imageItem{width:120px;height:90px}}";
const tagId$3 = "@linrx-223/dsh-messy-ui/MarkdownRender.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$3) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$3;
	tag.textContent = css$3;
	document.head.appendChild(tag);
}
var MarkdownRender_default = {
	userRow: "MarkdownRender_userRow",
	userStack: "MarkdownRender_userStack",
	bubble: "MarkdownRender_bubble",
	refChip: "MarkdownRender_refChip",
	imageGrid: "MarkdownRender_imageGrid",
	imageItem: "MarkdownRender_imageItem",
	imageLoading: "MarkdownRender_imageLoading",
	imageError: "MarkdownRender_imageError",
	actions: "MarkdownRender_actions",
	timeStart: "MarkdownRender_timeStart",
	action: "MarkdownRender_action"
};

//#endregion
//#region src/client/markdown/UserMarkdownNodeView.tsx
/** Split a user node's content into text / images / remaining blocks. */
function contentParts(content) {
	const texts = [];
	const images = [];
	const rest = [];
	for (const block of content) {
		const b = block;
		if (b.type === "text" && typeof b.text === "string") texts.push(b.text);
		else if (b.type === "image" && b.attachment !== void 0) images.push({ attachment: b.attachment });
		else rest.push(block);
	}
	return {
		text: texts.join(""),
		images,
		rest
	};
}
/** One image attachment with loading / ready / error states. */
function UserImageItem({ url, alt, errorLabel, index }) {
	const [state$2, setState] = (0, react.useState)(url != null ? "loading" : "error");
	(0, react.useEffect)(() => {
		setState(url != null ? "loading" : "error");
	}, [url]);
	if (url == null || state$2 === "error") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		className: `${MarkdownRender_default.imageItem} ${MarkdownRender_default.imageError}`,
		role: "img",
		"aria-label": errorLabel,
		children: errorLabel
	}, `missing-${index}`);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
		className: `${MarkdownRender_default.imageItem}${state$2 === "loading" ? ` ${MarkdownRender_default.imageLoading}` : ""}`,
		src: url,
		alt,
		onLoad: () => setState("ready"),
		onError: () => setState("error")
	}, `${url}-${index}`);
}
/** Minimal image grid: the host's ImageGallery atom is gone on this build. */
function UserImageGrid({ images, load, alt, errorLabel }) {
	const [urls, setUrls] = (0, react.useState)([]);
	(0, react.useEffect)(() => {
		let alive = true;
		Promise.all(images.map(async ({ attachment }) => {
			try {
				return await load(attachment);
			} catch {
				return null;
			}
		})).then((next) => {
			if (alive) setUrls(next);
		});
		return () => {
			alive = false;
		};
	}, [images, load]);
	if (images.length === 0) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: MarkdownRender_default.imageGrid,
		children: images.map((_, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UserImageItem, {
			index,
			url: urls[index],
			alt,
			errorLabel
		}, `image-${index}`))
	});
}
/** Same-day clock `HH:MM`, otherwise a locale numeric date + `HH:MM`. */
function formatClock(time, now = Date.now()) {
	if (!Number.isFinite(time)) return "";
	const d = new Date(time);
	const n = new Date(now);
	if (Number.isNaN(d.getTime()) || Number.isNaN(n.getTime())) return "";
	const clock = new Intl.DateTimeFormat(void 0, {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false
	}).format(d);
	if (d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate()) return clock;
	const date = new Intl.DateTimeFormat(void 0, {
		month: "numeric",
		day: "numeric"
	}).format(d);
	if (d.getFullYear() === n.getFullYear()) return `${date} ${clock}`;
	const full = new Intl.DateTimeFormat(void 0, {
		year: "numeric",
		month: "numeric",
		day: "numeric"
	}).format(d);
	return `${full} ${clock}`;
}
/** Plain-text projection with /name @name reference chips (stock look). */
function projectUserText(text) {
	const re = /(^|\s)([/@][\w-]+)(?=\s|$)/g;
	const parts = [];
	let cursor = 0;
	let m;
	while ((m = re.exec(text)) !== null) {
		const tokenStart = m.index + (m[1]?.length ?? 0);
		const label = m[2] ?? "";
		if (tokenStart > cursor) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.UserTextRun, { text: text.slice(cursor, tokenStart) }, cursor));
		parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: MarkdownRender_default.refChip,
			"data-ref-chip": label.startsWith("@") ? "subagent" : "skill",
			children: label
		}, tokenStart));
		cursor = tokenStart + label.length;
	}
	if (parts.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.UserTextRun, { text });
	if (cursor < text.length) parts.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.UserTextRun, { text: text.slice(cursor) }, cursor));
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: parts });
}
/** Copy + clock actions row (user bubble chrome). */
function UserBubbleActions({ text, time, t }) {
	const [copied, setCopied] = (0, react.useState)(false);
	const onCopy = () => {
		(0, __deepseek_ai_dsh_client_ui_primitives.writeClipboard)(text).then((ok) => {
			if (!ok) return;
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1e3);
		});
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: MarkdownRender_default.actions,
		children: [Number.isFinite(time) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: MarkdownRender_default.timeStart,
			children: formatClock(time)
		}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Tooltip, {
			label: copied ? t("copied") : t("copy"),
			side: "bottom",
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: MarkdownRender_default.action,
				"aria-label": copied ? t("copied") : t("copy"),
				onClick: onCopy,
				children: copied ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, {})
			})
		})]
	});
}
/** Right-aligned bubble shared by user and steering rows. */
function UserStyleBubble({ content, imageLoader, renderMarkdown, t, actions, imageAlt, imageError }) {
	const { text, images, rest } = contentParts(content);
	const truncated = (total) => t("json.truncated", { total });
	const showBubble = text !== "" || rest.length > 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: MarkdownRender_default.userRow,
		"data-time-hover-root": true,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: MarkdownRender_default.userStack,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(UserImageGrid, {
				images,
				load: imageLoader,
				alt: imageAlt,
				errorLabel: imageError
			}), showBubble && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: MarkdownRender_default.bubble,
				children: [renderMarkdown ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.MarkdownText, { text }) : projectUserText(text), rest.map((block, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.JsonBlock, {
					label: t("message.extraBlock"),
					payload: block,
					truncatedLabel: truncated
				}, i))]
			})]
		}), actions?.(text)]
	});
}
/** User and admitted-steering keyed Chat renderer (shadow, priority -1). */
const UserMarkdownNodeView = (0, react.memo)(function UserMarkdownNodeView$1(props) {
	const { node, t, useMdRender, imageAlt, imageError } = props;
	const loadImage = props.loadImage;
	const md = useMdRender((value) => value);
	const renderMarkdown = md?.value?.renderUserMarkdown ?? false;
	const data = node.data;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UserStyleBubble, {
		content: data.content,
		imageLoader: loadImage,
		renderMarkdown,
		t,
		imageAlt,
		imageError,
		actions: (text) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UserBubbleActions, {
			text,
			time: data.time,
			t
		})
	});
});

//#endregion
//#region src/client/motion/motion-locales.ts
/** Copy for the 动效 (Motion) settings section. */
/** Dictionary namespace owned by the motion surface. */
const MOTION_NS = "ui-custom.motion";
/** Simplified Chinese copy. */
const zh = {
	nav: "动效",
	title: "动效",
	intro: "对话内容的入场动效。",
	presetTitle: "预设方案",
	presetDesc: "一键应用整套动效组合，无需逐项调试；应用后仍可自由微调。",
	presetFluid: "流畅",
	presetFluidDesc: "层叠上浮与滑动，明快活泼。",
	presetElegant: "优雅",
	presetElegantDesc: "柔和模糊与绽放，安静高级。",
	presetMinimal: "极简",
	presetMinimalDesc: "仅保留轻微淡入，近乎无感。",
	toggleTitle: "对话入场动效",
	toggleDesc: "载入或切换对话时，消息以动效出现，而不是瞬间跳出；关闭后恢复原生表现。",
	styleTitle: "动效样式",
	styleDesc: "选择对话内容出现的方式（关闭入场动效时不可用）。",
	styleFadeUp: "淡入上浮",
	styleFade: "轻柔淡入",
	styleRiseScale: "上浮放大",
	styleSlideIn: "右侧滑入",
	styleBlurIn: "模糊显影",
	styleScaleIn: "轻盈缩放",
	sidebarToggleTitle: "侧边栏动效",
	sidebarToggleDesc: "打开 Web 时侧边栏树逐项出现，展开工作区时对话框浮现。",
	sidebarStyleTitle: "侧边栏动效样式",
	sidebarStyleDesc: "侧边栏会话树的出现方式，与对话动效独立选择。",
	styleSlideLeft: "左侧滑入",
	styleExpand: "纵向展开",
	styleSlideDown: "自上而下",
	selectionToggleTitle: "选中框动效",
	selectionToggleDesc: "切换对话时，当前会话行描出常驻的选中框。",
	newChatToggleTitle: "新建对话动效",
	newChatToggleDesc: "新建对话时，欢迎界面和输入区淡入出现。",
	newChatStyleTitle: "新建对话动效样式",
	newChatStyleDesc: "新建对话时欢迎界面的出现方式。",
	styleReveal: "轻柔显影",
	styleBloom: "柔和绽放",
	styleZoom: "柔和缩放",
	settingsToggleTitle: "设置界面动效",
	settingsToggleDesc: "打开设置时面板从左下角向中间扩张，切换左侧标签时高亮与页面内容淡入；关闭后立即出现。"
};
/** English copy. */
const en = {
	nav: "Motion",
	title: "Motion",
	intro: "Entrance motion for conversation content.",
	presetTitle: "Presets",
	presetDesc: "Apply a complete motion combo in one click — no per-option tuning; every value stays editable afterwards.",
	presetFluid: "Fluid",
	presetFluidDesc: "Cascading rise and slide — bright and lively.",
	presetElegant: "Elegant",
	presetElegantDesc: "Soft blur and bloom — quiet and refined.",
	presetMinimal: "Minimal",
	presetMinimalDesc: "Barely-there fades only — almost imperceptible.",
	toggleTitle: "Conversation entrance motion",
	toggleDesc: "Messages arrive with a motion effect when a conversation loads or switches, instead of popping in at once; off = stock behavior.",
	styleTitle: "Motion style",
	styleDesc: "How conversation content arrives (unavailable while entrance motion is off).",
	styleFadeUp: "Fade up",
	styleFade: "Gentle fade",
	styleRiseScale: "Rise & scale",
	styleSlideIn: "Slide in",
	styleBlurIn: "Blur in",
	styleScaleIn: "Gentle scale",
	sidebarToggleTitle: "Sidebar motion",
	sidebarToggleDesc: "The sidebar tree cascades in on web load; workspace rows fade in when their group expands.",
	sidebarStyleTitle: "Sidebar motion style",
	sidebarStyleDesc: "How the sidebar session tree arrives — independent of the transcript style.",
	styleSlideLeft: "Slide in from left",
	styleExpand: "Expand",
	styleSlideDown: "Drop in",
	selectionToggleTitle: "Selection box",
	selectionToggleDesc: "Trace a persistent selection box on the active conversation row when switching.",
	newChatToggleTitle: "New conversation motion",
	newChatToggleDesc: "A brand-new conversation's welcome dialog and composer fade in.",
	newChatStyleTitle: "New conversation style",
	newChatStyleDesc: "How the welcome dialog of a brand-new conversation arrives.",
	styleReveal: "Soft reveal",
	styleBloom: "Gentle bloom",
	styleZoom: "Soft zoom",
	settingsToggleTitle: "Settings motion",
	settingsToggleDesc: "The settings dialog expands from the lower-left, nav highlight and page content fade in on switch; off = instant appearance."
};

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\motion\MotionSection.module.css.mjs
const css$2 = ".MotionSection_section{display:flex;flex-direction:column;gap:var(--dsu-space-3, 12px)}.MotionSection_heading{margin:0;font-size:16px;line-height:24px;font-weight:600}.MotionSection_intro{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}.MotionSection_row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0}.MotionSection_rowDivider{border-top:1px solid var(--dsw-alias-border-l2)}.MotionSection_rowDisabled{opacity:.5}.MotionSection_rowText{min-width:0}.MotionSection_title{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}.MotionSection_desc{margin-top:2px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}.MotionSection_switch{flex:none;display:inline-flex;align-items:center}.MotionSection_checkbox{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}.MotionSection_selector{display:inline-flex;align-items:center;gap:12px;height:var(--dsu-control-h, 32px);padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-control-radius, 6px);background:var(--dsw-specific-input-major);font:inherit;font-size:var(--dsu-font-md, 13px);line-height:20px;color:var(--dsw-alias-label-primary);cursor:pointer}.MotionSection_selector:hover:not(:disabled){border-color:var(--dsw-alias-border-l3);background:var(--dsw-alias-interactive-bg-hover)}.MotionSection_selector:disabled{cursor:default;color:var(--dsw-alias-label-tertiary)}.MotionSection_chevron{flex:none}.MotionSection_presets{display:inline-flex;gap:6px;flex:none}.MotionSection_preset{display:inline-flex;align-items:center;gap:6px;height:var(--dsu-control-h, 32px);padding:0 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsu-pill-radius, 999px);background:transparent;font:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary);cursor:pointer;transition:background-color .16s ease,border-color .16s ease,color .16s ease}.MotionSection_preset:hover:not(:disabled){border-color:var(--dsw-alias-border-l3);background:var(--dsw-alias-interactive-bg-hover)}.MotionSection_presetActive{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-label-primary)}@media(max-width:560px){.MotionSection_row{flex-wrap:wrap}.MotionSection_selector{max-width:100%}.MotionSection_presets{flex-wrap:wrap}}";
const tagId$2 = "@linrx-223/dsh-messy-ui/MotionSection.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$2) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$2;
	tag.textContent = css$2;
	document.head.appendChild(tag);
}
var MotionSection_default = {
	section: "MotionSection_section",
	heading: "MotionSection_heading",
	intro: "MotionSection_intro",
	row: "MotionSection_row",
	rowDivider: "MotionSection_rowDivider",
	rowDisabled: "MotionSection_rowDisabled",
	rowText: "MotionSection_rowText",
	title: "MotionSection_title",
	desc: "MotionSection_desc",
	switch: "MotionSection_switch",
	checkbox: "MotionSection_checkbox",
	selector: "MotionSection_selector",
	chevron: "MotionSection_chevron",
	presets: "MotionSection_presets",
	preset: "MotionSection_preset",
	presetActive: "MotionSection_presetActive"
};

//#endregion
//#region src/client/motion/MotionSection.tsx
/** The selectable transcript styles, in display order (the default is the first). */
const STYLE_OPTIONS = [
	{
		id: "fade-up",
		label: "styleFadeUp"
	},
	{
		id: "fade",
		label: "styleFade"
	},
	{
		id: "rise-scale",
		label: "styleRiseScale"
	},
	{
		id: "slide-in",
		label: "styleSlideIn"
	},
	{
		id: "blur-in",
		label: "styleBlurIn"
	},
	{
		id: "scale-in",
		label: "styleScaleIn"
	}
];
/** The selectable sidebar styles, in display order (the default is the first). */
const SIDEBAR_OPTIONS = [
	{
		id: "slide-left",
		label: "styleSlideLeft"
	},
	{
		id: "fade",
		label: "styleFade"
	},
	{
		id: "expand",
		label: "styleExpand"
	},
	{
		id: "slide-down",
		label: "styleSlideDown"
	}
];
/** The selectable new-conversation styles (large-surface, gentle set). */
const NEW_CHAT_OPTIONS = [
	{
		id: "reveal",
		label: "styleReveal"
	},
	{
		id: "fade",
		label: "styleFade"
	},
	{
		id: "bloom",
		label: "styleBloom"
	},
	{
		id: "zoom",
		label: "styleZoom"
	}
];
/** Preset label + description locale keys, keyed by preset id (see MOTION_PRESETS). */
const PRESET_META = {
	fluid: {
		label: "presetFluid",
		desc: "presetFluidDesc"
	},
	elegant: {
		label: "presetElegant",
		desc: "presetElegantDesc"
	},
	minimal: {
		label: "presetMinimal",
		desc: "presetMinimalDesc"
	}
};
/** Whether a config bundle matches the section's current motion values. */
function matchesPreset(section, config) {
	return (section?.motionEnabled ?? true) === config.motionEnabled && (section?.motionStyle ?? DEFAULT_MOTION_STYLE) === config.motionStyle && (section?.sidebarMotionEnabled ?? true) === config.sidebarMotionEnabled && (section?.sidebarMotionStyle ?? DEFAULT_SIDEBAR_MOTION_STYLE) === config.sidebarMotionStyle && (section?.selectionMotionEnabled ?? true) === config.selectionMotionEnabled && (section?.newChatMotionEnabled ?? true) === config.newChatMotionEnabled && (section?.newChatMotionStyle ?? DEFAULT_NEW_CHAT_MOTION_STYLE) === config.newChatMotionStyle && (section?.settingsMotionEnabled ?? true) === config.settingsMotionEnabled;
}
/**
* Render the motion settings section content.
* @param props - composed Settings slot props.
*/
function MotionSection({ useMotion, setMotionEnabled, setMotionStyle, setSidebarMotionEnabled, setSidebarMotionStyle, setSelectionMotionEnabled, setNewChatMotionEnabled, setNewChatMotionStyle, setSettingsMotionEnabled, applyMotionPreset, t }) {
	const scope = useMotion((value) => value);
	const enabled = scope?.value?.motionEnabled ?? true;
	const sidebarEnabled = scope?.value?.sidebarMotionEnabled ?? true;
	const selectionEnabled = scope?.value?.selectionMotionEnabled ?? true;
	const newChatEnabled = scope?.value?.newChatMotionEnabled ?? true;
	const settingsEnabled = scope?.value?.settingsMotionEnabled ?? true;
	const newChatStyle = isNewChatMotionStyle(scope?.value?.newChatMotionStyle) ? scope.value.newChatMotionStyle : DEFAULT_NEW_CHAT_MOTION_STYLE;
	const style = isMotionStyle(scope?.value?.motionStyle) ? scope.value.motionStyle : DEFAULT_MOTION_STYLE;
	const sidebarStyle = isSidebarMotionStyle(scope?.value?.sidebarMotionStyle) ? scope.value.sidebarMotionStyle : DEFAULT_SIDEBAR_MOTION_STYLE;
	const [open, setOpen] = (0, react.useState)(false);
	const [sidebarOpen, setSidebarOpen] = (0, react.useState)(false);
	const [newChatOpen, setNewChatOpen] = (0, react.useState)(false);
	const translator = t;
	const selectedLabel = (STYLE_OPTIONS.find((option) => option.id === style) ?? STYLE_OPTIONS[0]).label;
	const sidebarSelectedLabel = (SIDEBAR_OPTIONS.find((option) => option.id === sidebarStyle) ?? SIDEBAR_OPTIONS[0]).label;
	const newChatSelectedLabel = (NEW_CHAT_OPTIONS.find((option) => option.id === newChatStyle) ?? NEW_CHAT_OPTIONS[0]).label;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: MotionSection_default.section,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
				className: MotionSection_default.heading,
				children: translator("title")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: MotionSection_default.intro,
				children: translator("intro")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${MotionSection_default.rowDivider}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("presetTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("presetDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: MotionSection_default.presets,
					role: "group",
					"aria-label": translator("presetTitle"),
					children: MOTION_PRESETS.map((preset) => {
						const meta = PRESET_META[preset.id];
						if (meta === void 0) return null;
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: `${MotionSection_default.preset} ${matchesPreset(scope?.value, preset.config) ? MotionSection_default.presetActive : ""}`,
							"aria-pressed": matchesPreset(scope?.value, preset.config),
							title: translator(meta.desc),
							onClick: () => applyMotionPreset(preset.id),
							children: translator(meta.label)
						}, preset.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${MotionSection_default.rowDivider}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("toggleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("toggleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
					className: MotionSection_default.switch,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: MotionSection_default.checkbox,
						"aria-label": translator("toggleTitle"),
						checked: enabled,
						onChange: (event) => setMotionEnabled(event.target.checked)
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${enabled ? "" : MotionSection_default.rowDisabled}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("styleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("styleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
					open,
					onClose: () => {
						setOpen(false);
					},
					items: STYLE_OPTIONS.map((option) => ({
						id: option.id,
						label: translator(option.label)
					})),
					selectedId: style,
					onSelect: (id) => {
						setOpen(false);
						if (isMotionStyle(id)) setMotionStyle(id);
					},
					align: "end",
					portal: true,
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: MotionSection_default.selector,
						disabled: !enabled,
						"aria-haspopup": "menu",
						"aria-expanded": open,
						onClick: () => {
							setOpen((value) => !value);
						},
						children: [translator(selectedLabel), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: MotionSection_default.chevron })]
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${MotionSection_default.rowDivider}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("sidebarToggleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("sidebarToggleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
					className: MotionSection_default.switch,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: MotionSection_default.checkbox,
						"aria-label": translator("sidebarToggleTitle"),
						checked: sidebarEnabled,
						onChange: (event) => setSidebarMotionEnabled(event.target.checked)
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${sidebarEnabled ? "" : MotionSection_default.rowDisabled}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("sidebarStyleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("sidebarStyleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
					open: sidebarOpen,
					onClose: () => {
						setSidebarOpen(false);
					},
					items: SIDEBAR_OPTIONS.map((option) => ({
						id: option.id,
						label: translator(option.label)
					})),
					selectedId: sidebarStyle,
					onSelect: (id) => {
						setSidebarOpen(false);
						if (isSidebarMotionStyle(id)) setSidebarMotionStyle(id);
					},
					align: "end",
					portal: true,
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: MotionSection_default.selector,
						disabled: !sidebarEnabled,
						"aria-haspopup": "menu",
						"aria-expanded": sidebarOpen,
						onClick: () => {
							setSidebarOpen((value) => !value);
						},
						children: [translator(sidebarSelectedLabel), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: MotionSection_default.chevron })]
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${MotionSection_default.rowDivider}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("selectionToggleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("selectionToggleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
					className: MotionSection_default.switch,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: MotionSection_default.checkbox,
						"aria-label": translator("selectionToggleTitle"),
						checked: selectionEnabled,
						onChange: (event) => setSelectionMotionEnabled(event.target.checked)
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${MotionSection_default.rowDivider}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("newChatToggleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("newChatToggleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
					className: MotionSection_default.switch,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: MotionSection_default.checkbox,
						"aria-label": translator("newChatToggleTitle"),
						checked: newChatEnabled,
						onChange: (event) => setNewChatMotionEnabled(event.target.checked)
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${newChatEnabled ? "" : MotionSection_default.rowDisabled}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("newChatStyleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("newChatStyleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.Menu, {
					open: newChatOpen,
					onClose: () => {
						setNewChatOpen(false);
					},
					items: NEW_CHAT_OPTIONS.map((option) => ({
						id: option.id,
						label: translator(option.label)
					})),
					selectedId: newChatStyle,
					onSelect: (id) => {
						setNewChatOpen(false);
						if (isNewChatMotionStyle(id)) setNewChatMotionStyle(id);
					},
					align: "end",
					portal: true,
					anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: MotionSection_default.selector,
						disabled: !newChatEnabled,
						"aria-haspopup": "menu",
						"aria-expanded": newChatOpen,
						onClick: () => {
							setNewChatOpen((value) => !value);
						},
						children: [translator(newChatSelectedLabel), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(__deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: MotionSection_default.chevron })]
					})
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `${MotionSection_default.row} ${MotionSection_default.rowDivider}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: MotionSection_default.rowText,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.title,
						children: translator("settingsToggleTitle")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: MotionSection_default.desc,
						children: translator("settingsToggleDesc")
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
					className: MotionSection_default.switch,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: MotionSection_default.checkbox,
						"aria-label": translator("settingsToggleTitle"),
						checked: settingsEnabled,
						onChange: (event) => setSettingsMotionEnabled(event.target.checked)
					})
				})]
			})
		]
	});
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\motion\motion.module.css.mjs
const css$1 = ".dsu-motion-fade-up{animation:motion_dsu-motion-rise .28s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-fade{animation:motion_dsu-motion-fade-in .24s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-rise-scale{animation:motion_dsu-motion-rise-scale .3s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-slide-in{animation:motion_dsu-motion-slide-in .28s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-blur-in{animation:motion_dsu-motion-blur-in .3s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-scale-in{animation:motion_dsu-motion-scale-in .28s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-slide-left{animation:motion_dsu-motion-slide-left .28s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-expand{animation:motion_dsu-motion-expand .28s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms);transform-origin:top}.dsu-motion-slide-down{animation:motion_dsu-motion-slide-down .28s cubic-bezier(.33,1,.68,1) both;animation-delay:var(--dsu-motion-delay, 0ms)}.dsu-motion-panel{animation:motion_dsu-motion-panel .3s cubic-bezier(.33,1,.68,1) both}.dsu-motion-reveal{animation:motion_dsu-motion-reveal .42s cubic-bezier(.33,1,.68,1) both}@keyframes motion_dsu-motion-reveal{0%{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}.dsu-motion-bloom{animation:motion_dsu-motion-bloom .42s cubic-bezier(.33,1,.68,1) both}@keyframes motion_dsu-motion-bloom{0%{opacity:0;transform:scale(.99)}to{opacity:1;transform:none}}.dsu-motion-zoom{animation:motion_dsu-motion-zoom .4s cubic-bezier(.33,1,.68,1) both}@keyframes motion_dsu-motion-zoom{0%{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-panel{0%{opacity:.4;transform:translateY(6px)}to{opacity:1;transform:none}}.dsu-motion-select{animation:motion_dsu-motion-select .32s cubic-bezier(.33,1,.68,1) both}@keyframes motion_dsu-motion-select{0%{box-shadow:inset 0 0 0 0 transparent,inset 3px 0 0 0 transparent}to{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsu-accent, #4176e6) 45%,transparent),inset 3px 0 color-mix(in srgb,var(--dsu-accent, #4176e6) 90%,transparent)}}@keyframes motion_dsu-motion-rise{0%{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-fade-in{0%{opacity:0}to{opacity:1}}@keyframes motion_dsu-motion-rise-scale{0%{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-slide-in{0%{opacity:0;transform:translate(12px)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-slide-left{0%{opacity:0;transform:translate(-12px)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-blur-in{0%{opacity:0;filter:blur(6px);transform:translateY(4px)}to{opacity:1;filter:blur(0);transform:none}}@keyframes motion_dsu-motion-scale-in{0%{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-expand{0%{opacity:0;transform:scaleY(.8)}to{opacity:1;transform:none}}@keyframes motion_dsu-motion-slide-down{0%{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.dsu-motion-fade-up,.dsu-motion-fade,.dsu-motion-rise-scale,.dsu-motion-slide-in,.dsu-motion-blur-in,.dsu-motion-scale-in,.dsu-motion-slide-left,.dsu-motion-expand,.dsu-motion-slide-down,.dsu-motion-reveal,.dsu-motion-bloom,.dsu-motion-zoom{animation-name:motion_dsu-motion-fade-in;animation-duration:.1s;animation-delay:0ms}.dsu-motion-select,.dsu-motion-panel{animation:none}}";
const tagId$1 = "@linrx-223/dsh-messy-ui/motion.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId$1;
	tag.textContent = css$1;
	document.head.appendChild(tag);
}

//#endregion
//#region src/client/motion/motion.ts
/** Chat-row selector: the host renders one anchored row per message. */
const ANCHOR = "[data-chat-anchor-key]";
/** Sidebar tree items: session/workspace rows inside a `role="tree"`. */
const TREE_ITEM = "[role=\"tree\"] [role=\"treeitem\"]";
/** Every tracked item on a container (rows + tree items, one kind per container). */
const ITEM_SELECTOR = `${ANCHOR}, ${TREE_ITEM}`;
/**
* Selection-box animation class: applied to a sidebar tree item the moment it
* becomes the active conversation, briefly tracing the selection box around
* it (see motion.module.css) before the host's static highlight takes over.
*/
const SELECT_ANIMATION_CLASS = "dsu-motion-select";
/**
* Panel-loading class: applied to the transcript column when a conversation
* loads or switches — the whole column fades in with a gentle drop while its
* rows stagger in (see motion.module.css).
*/
const PANEL_ANIMATION_CLASS = "dsu-motion-panel";
/**
* Entrance classes applied to marked rows. Literal (global) classes on
* purpose: the engine runs identically in the browser and in jsdom tests,
* independent of CSS-module processing (the keyframes live in
* motion.module.css). ROW_IN_CLASS is the "already animated" marker used for
* reuse detection and cleanup; the style class drives the animation.
*/
const ROW_IN_CLASS = "dsu-motion-row-in";
/**
* Every style class the engine may apply (for reuse reset + cleanup). The
* style sets share the `fade` id, so the union is deduplicated.
*/
const STYLE_CLASSES = [...new Set([
	...MOTION_STYLES,
	...SIDEBAR_MOTION_STYLES,
	...NEW_CHAT_MOTION_STYLES
])].map((style) => styleClass(style));
/** Pure: the CSS class that carries one style's entrance animation. */
function styleClass(style) {
	return `dsu-motion-${style}`;
}
/** Per-row stagger step on load batches (ms). */
const STAGGER_STEP_MS = 40;
/** Stagger cap: rows beyond this wait no longer (the tail joins together). */
const STAGGER_CAP_MS = 320;
/** Longest buffered batch queue while the feature is disabled. */
const MAX_PENDING_BATCHES = 8;
/**
* Buffered batches older than this (ms) are dropped at flush: their rows have
* been on screen long enough that replaying the entrance would read as a
* pop-in, not an arrival. Covers slow settings resolution and re-enables.
*/
const FRESHNESS_WINDOW_MS = 400;
/** Delay before the session-switch replay scans the transcript (host commit). */
const SWITCH_REPLAY_MS = 60;
/** Retry interval while the transcript rows have not mounted yet. */
const SWITCH_RETRY_MS = 80;
/** Max replay retries before giving up on an empty transcript. */
const MAX_SWITCH_RETRIES = 12;
/** Pure: the entrance delay for the i-th row of a load batch (0-based). */
function staggerDelay(index) {
	const i = Number.isFinite(index) && index > 0 ? Math.floor(index) : 0;
	return Math.min(i * STAGGER_STEP_MS, STAGGER_CAP_MS);
}
/** Pure: whether an added node is a top-level chat row (not nested in one). */
function isChatRow(node) {
	return node instanceof HTMLElement && node.matches(ANCHOR) && node.parentElement?.closest(ANCHOR) === null;
}
/**
* Pure: whether an added node is a sidebar tree item. Nested items are
* allowed: session rows live INSIDE their workspace group row (the host
* nests them), so a top-level-only check would silently drop them.
*/
function isTreeItem(node) {
	return node instanceof HTMLElement && node.matches(TREE_ITEM);
}
/** Whether any motion toggle is on (the engine stays inert only when all are off). */
function anyMotionEnabled(state$2) {
	return state$2.transcript || state$2.sidebar || state$2.selection || state$2.newChat;
}
/**
* Install the entrance-motion engine. Starts observing immediately (batches
* buffer while disabled) and returns the engine handle: teardown plus the
* session-switch replay signal (see {@link MotionEngine}).
* @param options - feature-state access (scope-driven).
*/
function installConversationEntrance(options) {
	let state$2 = options.getState();
	let pending = [];
	const marked = new Set();
	const lastCount = new Map();
	let notifyCount = 0;
	let switchTimer = 0;
	let switchAttempts = 0;
	let bootTimer = 0;
	let bootAttempts = 0;
	let disposed = false;
	let bootScanned = false;
	const clearMarked = () => {
		for (const row of marked) {
			row.classList.remove(ROW_IN_CLASS, SELECT_ANIMATION_CLASS, ...STYLE_CLASSES);
			row.style.removeProperty("--dsu-motion-delay");
		}
		marked.clear();
		for (const row of document.querySelectorAll(`.${SELECT_ANIMATION_CLASS}`)) row.classList.remove(SELECT_ANIMATION_CLASS);
	};
	function applyBatch(rows, load) {
		const ordered = [...rows].sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
		const isTree = ordered[0] !== void 0 && isTreeItem(ordered[0]);
		const styleCls = styleClass(isTree ? state$2.sidebarStyle : state$2.style);
		for (let i = 0; i < ordered.length; i++) {
			const row = ordered[i];
			row.style.setProperty("--dsu-motion-delay", load ? `${staggerDelay(i)}ms` : "0ms");
			if (row.classList.contains(ROW_IN_CLASS)) {
				row.classList.remove(ROW_IN_CLASS, ...STYLE_CLASSES);
				row.offsetWidth;
			}
			row.classList.add(ROW_IN_CLASS, styleCls);
			marked.add(row);
		}
	}
	function syncEnabled() {
		const next = options.getState();
		if (!anyMotionEnabled(next)) {
			pending = [];
			clearMarked();
		} else if (!next.selection && state$2.selection) for (const row of document.querySelectorAll(`.${SELECT_ANIMATION_CLASS}`)) row.classList.remove(SELECT_ANIMATION_CLASS);
		state$2 = next;
		if (anyMotionEnabled(state$2)) {
			flush();
			scanTreeBoot();
		}
	}
	/**
	* One-shot boot scan for the sidebar tree: the tree can mount before the
	* engine installs (page-restored session), so its items would never reach
	* the observer. Marks whatever the observer missed with the load stagger,
	* and traces the persistent selection box on the restored active item.
	* Retries briefly until the tree has mounted.
	*/
	function scanTreeBoot() {
		if (disposed || !anyMotionEnabled(state$2)) return;
		const items = [...document.querySelectorAll(TREE_ITEM)].filter(isTreeItem);
		if (items.length === 0 && bootAttempts < MAX_SWITCH_RETRIES) {
			bootAttempts += 1;
			bootTimer = window.setTimeout(scanTreeBoot, SWITCH_RETRY_MS);
			return;
		}
		if (bootScanned) return;
		bootScanned = true;
		const fresh = items.filter((item) => !item.classList.contains(ROW_IN_CLASS));
		if (fresh.length > 0 && state$2.sidebar) applyBatch(fresh, true);
		const selected = items.find((item) => item.getAttribute("aria-selected") === "true");
		if (selected !== void 0) playSelectAnimation(selected);
	}
	function flush() {
		if (pending.length === 0) return;
		const now = performance.now();
		const fresh = pending.filter((batch) => now - batch.time <= FRESHNESS_WINDOW_MS);
		for (const batch of fresh) {
			const isTree = batch.rows[0] !== void 0 && isTreeItem(batch.rows[0]);
			if (isTree ? !state$2.sidebar : !state$2.transcript) continue;
			applyBatch(batch.rows, batch.load);
			for (const row of batch.rows) if (isTreeItem(row) && row.getAttribute("aria-selected") === "true") playSelectAnimation(row);
		}
		pending = [];
	}
	/**
	* Selection-box entrance: the tree item that just became the active
	* conversation fades a selection box in and keeps it (the class stays until
	* the item loses selection). Replays on every visit (the class is
	* force-restarted), independent of row reuse.
	*/
	function playSelectAnimation(row) {
		if (disposed || !state$2.selection) return;
		row.classList.remove(SELECT_ANIMATION_CLASS);
		row.offsetWidth;
		row.classList.add(SELECT_ANIMATION_CLASS);
	}
	const observer = new MutationObserver((mutations) => {
		const byParent = new Map();
		const removedByParent = new Set();
		const touched = [];
		const seen = new Set();
		for (const mutation of mutations) {
			if (mutation.type === "attributes") {
				if (mutation.attributeName === "aria-selected") {
					const target = mutation.target;
					if (target instanceof HTMLElement && target.matches(TREE_ITEM)) if (target.getAttribute("aria-selected") === "true") playSelectAnimation(target);
					else target.classList.remove(SELECT_ANIMATION_CLASS);
				}
				continue;
			}
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) {
				if (!(node instanceof HTMLElement)) continue;
				const rows = [];
				if (node.matches(ANCHOR) || node.matches(TREE_ITEM)) rows.push(node);
				else for (const inner of node.querySelectorAll(ITEM_SELECTOR)) rows.push(inner);
				for (const row of rows) {
					if (seen.has(row)) continue;
					seen.add(row);
					const parent = row.parentElement;
					if (parent === null) continue;
					const list = byParent.get(parent);
					if (list === void 0) byParent.set(parent, [row]);
					else list.push(row);
					touched.push(parent);
				}
			}
			for (const node of mutation.removedNodes) {
				if (!(node instanceof HTMLElement)) continue;
				const hadItems = node.matches(ANCHOR) || node.querySelector(ANCHOR) !== null || node.matches(TREE_ITEM) || node.querySelector(TREE_ITEM) !== null;
				if (!hadItems) continue;
				const parent = node.matches(ANCHOR) || node.matches(TREE_ITEM) ? mutation.target : node;
				if (!(parent instanceof Element)) continue;
				removedByParent.add(parent);
				touched.push(parent);
			}
		}
		const batches = [];
		for (const [parent, rows] of byParent) {
			const wasEmpty = (lastCount.get(parent) ?? 0) === 0;
			batches.push({
				rows,
				load: removedByParent.has(parent) || wasEmpty,
				time: performance.now()
			});
		}
		for (const parent of touched) lastCount.set(parent, parent.querySelectorAll(ITEM_SELECTOR).length);
		if (state$2.transcript || state$2.sidebar) for (const batch of batches) {
			if (batch.rows[0] !== void 0 && isTreeItem(batch.rows[0])) {
				if (!state$2.sidebar) continue;
				applyBatch(batch.rows, batch.load);
				for (const row of batch.rows) if (row.getAttribute("aria-selected") === "true") playSelectAnimation(row);
				continue;
			}
			if (state$2.transcript) applyBatch(batch.rows, batch.load);
		}
		else {
			pending.push(...batches.filter((batch) => {
				if (batch.load) return true;
				return batch.rows[0] !== void 0 && !isTreeItem(batch.rows[0]);
			}));
			if (pending.length > MAX_PENDING_BATCHES) pending.splice(0, pending.length - MAX_PENDING_BATCHES);
		}
	});
	observer.observe(document.body ?? document.documentElement, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ["aria-selected"]
	});
	const unsubscribe = options.subscribe(syncEnabled);
	syncEnabled();
	/**
	* Force-replay the entrance on the transcript rows (load batch:
	* document-order stagger). Retries briefly while the host is still
	* committing the new transcript, so a slow switch still animates.
	*/
	function tryReplay() {
		if (disposed || !anyMotionEnabled(state$2)) return;
		const rows = [...document.querySelectorAll(ANCHOR)].filter(isChatRow);
		const flow = document.querySelector("[data-chat-flow]");
		if (rows.length === 0 && flow === null && switchAttempts < MAX_SWITCH_RETRIES) {
			switchAttempts += 1;
			switchTimer = window.setTimeout(tryReplay, SWITCH_RETRY_MS);
			return;
		}
		if (rows.length > 0 && state$2.transcript) applyBatch(rows, true);
		if (flow !== null && state$2.transcript) panelEntrance(flow);
	}
	function panelEntrance(el) {
		classEntrance(el, PANEL_ANIMATION_CLASS);
	}
	/** Restart one animation class on an element (drop, reflow, re-add). */
	function classEntrance(el, cls) {
		el.classList.remove(cls);
		el.offsetWidth;
		el.classList.add(cls);
	}
	/**
	* Schedule the blank-session (new conversation) entrance: apply the style
	* class the moment the host renders the welcome dialog into the composer
	* seat. One-shot per signal; a same-frame fallback covers the case where
	* the content was already rendered before the signal arrived.
	*/
	function scheduleComposerEntrance(style) {
		const composer = document.querySelector("[data-composer-seat]");
		if (composer === null) return;
		let applied = false;
		const apply$1 = () => {
			if (disposed || applied) return;
			const current = document.querySelector("[data-composer-seat]");
			if (current === null) return;
			applied = true;
			classEntrance(current, styleClass(style));
		};
		const observer$1 = new MutationObserver(() => {
			observer$1.disconnect();
			const latest = options.getState();
			if (!latest.blank || !latest.newChat) return;
			apply$1();
		});
		observer$1.observe(composer, {
			childList: true,
			subtree: true
		});
		requestAnimationFrame(() => {
			observer$1.disconnect();
			const latest = options.getState();
			if (latest.blank && latest.newChat) apply$1();
		});
	}
	return {
		dispose: () => {
			disposed = true;
			observer.disconnect();
			unsubscribe();
			window.clearTimeout(switchTimer);
			window.clearTimeout(bootTimer);
			pending = [];
			clearMarked();
		},
		notifySessionSwitch: () => {
			if (disposed) return;
			notifyCount += 1;
			const latest = options.getState();
			if (latest.newChat) scheduleComposerEntrance(latest.newChatStyle);
			window.clearTimeout(switchTimer);
			switchAttempts = 0;
			switchTimer = window.setTimeout(tryReplay, SWITCH_REPLAY_MS);
		}
	};
}

//#endregion
//#region src/client/settings-scope.ts
const isSame = (left, right) => JSON.stringify(left) === JSON.stringify(right);
/** Slice a raw settings object down to the fields that differ from defaults. */
const explicitFrom = (source) => {
	const out = {};
	if (source === void 0 || source === null || typeof source !== "object") return out;
	for (const [key, next] of Object.entries(source)) {
		if (key === "preset") continue;
		if (next === void 0) continue;
		if (isSame(DEFAULTS[key], next)) continue;
		out[key] = next;
	}
	return out;
};
/**
* Create the settings scope over the Host settings remote.
* @param remote - the `ctx.remote.settings` face.
* @param config - the loader-layer config (initial explicit values).
* @returns the scope handle.
*/
function createSettingsScope(remote, config) {
	const KEY = "dsu:ui-custom";
	const NS$1 = UI_CUSTOM_SETTINGS_NS;
	const presetOf = (source) => {
		const id = typeof source === "object" && source !== null ? source.preset : void 0;
		return resolvePreset(typeof id === "string" ? id : "");
	};
	let explicit = explicitFrom(config);
	let preset = presetOf(config);
	/**
	* Build the resolved section: theme fields go through normalizeConfig, every
	* other settings field (motion / history / marketplace / features …) passes
	* through from the explicit layer. Dropping them would freeze those sections
	* on their fallback defaults.
	*/
	const buildValue = () => {
		const normalized = normalizeConfig(explicit, preset);
		const out = { ...normalized };
		for (const [key, next] of Object.entries(explicit)) if (!(key in out)) out[key] = next;
		return out;
	};
	let value = buildValue();
	let revision;
	let remoteAvailable = true;
	let snap = {
		status: "ready",
		value,
		writable: true
	};
	const listeners = new Set();
	/** Snapshot identity is stable between changes (React's useSyncExternalStore contract). */
	const snapshot = () => snap;
	const emit = () => {
		snap = {
			status: "ready",
			value,
			writable: true
		};
		for (const listener of [...listeners]) try {
			listener(snap);
		} catch {}
	};
	const mirror = () => {
		try {
			window.localStorage.setItem(KEY, JSON.stringify({
				preset,
				explicit
			}));
		} catch {}
	};
	const adopt = (view) => {
		if (view === void 0 || view === null || typeof view !== "object") return;
		const settingsView = view;
		if (typeof settingsView.revision === "number") revision = settingsView.revision;
		const incoming = settingsView.value;
		if (incoming === void 0 || incoming === null || typeof incoming !== "object") return;
		preset = presetOf(incoming);
		const fromLoader = explicitFrom(config);
		const fromHost = explicitFrom(incoming);
		for (const key of Object.keys(fromLoader)) if (!(key in fromHost)) fromHost[key] = fromLoader[key];
		for (const key of LG_FIELDS) {
			if (!(key in explicit)) continue;
			if (!(key in fromHost) || fromHost[key] === DEFAULTS[key]) fromHost[key] = explicit[key];
		}
		explicit = fromHost;
		value = buildValue();
		mirror();
		emit();
	};
	/**
	* Push ops through the Host. Resolves true when accepted, false when the
	* remote service rejected/unavailable; callers revert their optimistic
	* local change on false so the UI never shows a phantom write.
	*/
	const write = async (ops) => {
		if (!remoteAvailable) return false;
		let lastError;
		for (let attempt = 0; attempt < 2; attempt++) try {
			const answer = await remote.mutate(NS$1, ops, revision);
			if (answer !== null && typeof answer === "object" && answer.ok === false) throw answer.error ?? new Error("settings/rejected");
			const view = answer !== null && typeof answer === "object" && answer.ok === true ? answer.value : answer;
			if (view !== null && view !== void 0 && typeof view.revision === "number") revision = view.revision;
			return true;
		} catch (error) {
			lastError = error;
			const message = String(error?.message ?? error);
			if (attempt === 0 && /changed since it was read|revision/i.test(message)) {
				try {
					const view = await fetchView();
					if (view?.revision !== void 0) revision = view.revision;
				} catch {}
				continue;
			}
			break;
		}
		remoteAvailable = false;
		console.warn("ui-custom: settings write rejected; the optimistic change was reverted", lastError);
		return false;
	};
	/** Read this namespace's Host view (value + revision). */
	const fetchView = async () => {
		const described = await remote.describe();
		const namespaces = described?.ok === true ? described.value?.namespaces ?? [] : described?.namespaces ?? [];
		return namespaces.find((entry) => entry.ns === NS$1);
	};
	const refresh = async () => {
		try {
			const view = await fetchView();
			if (view !== void 0) adopt(view);
		} catch (error) {
			remoteAvailable = false;
			console.warn("ui-custom: settings service unavailable, using the loader config", error);
		}
	};
	try {
		const raw = window.localStorage.getItem(KEY);
		if (raw !== null) {
			const cached = JSON.parse(raw);
			if (cached?.explicit !== void 0) explicit = {
				...explicitFrom(cached.explicit),
				...explicit
			};
			if (typeof cached?.preset === "string" && cached.preset !== "") preset = resolvePreset(cached.preset);
			value = buildValue();
		}
	} catch {}
	refresh();
	return {
		get value() {
			return value;
		},
		getSnapshot: snapshot,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		async set(field, next) {
			const previous = { ...explicit };
			const reverted = isSame(DEFAULTS[field], next);
			if (reverted) delete explicit[field];
			else explicit[field] = next;
			value = buildValue();
			mirror();
			emit();
			const ok = await write([{
				op: reverted ? "unset" : "set",
				path: [field],
				value: next
			}]);
			if (!ok) {
				explicit = previous;
				value = buildValue();
				mirror();
				emit();
			}
			return ok;
		},
		async unset(field) {
			const previous = { ...explicit };
			delete explicit[field];
			value = buildValue();
			mirror();
			emit();
			const ok = await write([{
				op: "unset",
				path: [field]
			}]);
			if (!ok) {
				explicit = previous;
				value = buildValue();
				mirror();
				emit();
			}
			return ok;
		},
		async setMany(entries) {
			const previous = { ...explicit };
			const ops = [];
			for (const [field, next] of entries) {
				const reverted = isSame(DEFAULTS[field], next);
				if (reverted) delete explicit[field];
				else explicit[field] = next;
				ops.push({
					op: reverted ? "unset" : "set",
					path: [field],
					value: next
				});
			}
			value = buildValue();
			mirror();
			emit();
			const ok = await write(ops);
			if (!ok) {
				explicit = previous;
				value = buildValue();
				mirror();
				emit();
			}
			return ok;
		},
		async unsetMany(fields) {
			const previous = { ...explicit };
			for (const field of fields) delete explicit[field];
			value = buildValue();
			mirror();
			emit();
			const ok = await write(fields.map((field) => ({
				op: "unset",
				path: [field]
			})));
			if (!ok) {
				explicit = previous;
				value = buildValue();
				mirror();
				emit();
			}
			return ok;
		}
	};
}

//#endregion
//#region \0dsh-css:C:\Users\97532\.dsh\plugins\dsh-client-ui-custom\src\client\custom.module.css.mjs
const css = "html[data-dsu-active=\"1\"] body{background-image:var(--dsu-gradient, none),var(--dsu-tone, none),var(--dsu-wallpaper, none);background-size:cover;background-position:center;background-attachment:fixed;background-repeat:no-repeat;zoom:var(--dsu-font-scale, 1);--dsw-font-family: var(--dsu-font);--ds-font-family-code: var(--dsu-code-font);font-family:var(--dsw-font-family);--dsw-static-deepseek-50: color-mix(in srgb, var(--dsu-accent, #4176e6) 15%, white);--dsw-static-deepseek-100: color-mix(in srgb, var(--dsu-accent, #4176e6) 30%, white);--dsw-static-deepseek-200: color-mix(in srgb, var(--dsu-accent, #4176e6) 45%, white);--dsw-static-deepseek-300: color-mix(in srgb, var(--dsu-accent, #4176e6) 62%, white);--dsw-static-deepseek-400: color-mix(in srgb, var(--dsu-accent, #4176e6) 78%, white);--dsw-static-deepseek-450: color-mix(in srgb, var(--dsu-accent, #4176e6) 92%, white);--dsw-static-deepseek-500: var(--dsu-accent, #4176e6);--dsw-static-deepseek-600: color-mix(in srgb, var(--dsu-accent, #4176e6) 85%, black);--dsw-static-deepseek-700-delete: color-mix(in srgb, var(--dsu-accent, #4176e6) 75%, black);--dsw-static-deepseek-800: color-mix(in srgb, var(--dsu-accent, #4176e6) 60%, black);--dsw-static-deepseek-900: color-mix(in srgb, var(--dsu-accent, #4176e6) 45%, black);--dsw-alias-brand-primary: var(--dsw-static-deepseek-500);--dsw-alias-brand-primary-new-colorprimary-new-color: var(--dsw-static-deepseek-450);--dsw-alias-brand-text: var(--dsw-static-deepseek-600);--dsw-alias-button-primary-fill: var(--dsw-alias-brand-primary);--dsw-alias-button-primary-hover: var(--dsw-static-deepseek-600);--dsw-alias-interactive-bg-active: color-mix(in srgb, var(--dsu-accent, #4176e6) 16%, transparent);--dsw-alias-interactive-bg-hover-accent: color-mix(in srgb, var(--dsu-accent, #4176e6) 14%, transparent);--dsw-alias-bg-base: color-mix(in srgb, var(--dsw-static-neutral-bluish-00) var(--dsu-surface-alpha, 50%), transparent);--dsw-specific-sidebar-fill: color-mix(in srgb, var(--dsw-static-neutral-bluish-50) var(--dsu-sidebar-alpha, 50%), transparent);--dsw-chat-surface: color-mix(in srgb, var(--dsw-static-neutral-bluish-00) var(--dsu-chat-alpha, 80%), transparent);--dsw-specific-input-major: color-mix(in srgb, var(--dsw-static-neutral-bluish-00) var(--dsu-input-alpha, 82%), transparent);--dsw-alias-markdown-code-block: color-mix(in srgb, var(--dsw-static-deepseek-50) var(--dsu-code-alpha, 45%), transparent);--dsw-alias-markdown-code-block-banner: color-mix(in srgb, var(--dsw-static-deepseek-100) calc(var(--dsu-code-alpha, 45%) + 10%), transparent);--dsw-alias-markdown-inline-code: color-mix(in srgb, var(--dsw-static-deepseek-100) calc(var(--dsu-code-alpha, 45%) + 15%), transparent);--dsw-alias-scrollbar-bg-l1: color-mix(in srgb, var(--dsu-accent, #4176e6) calc(var(--dsu-scrollbar, 0) * 30%), transparent);--dsw-alias-scrollbar-bg-l2: color-mix(in srgb, var(--dsu-accent, #4176e6) calc(var(--dsu-scrollbar, 0) * 30%), transparent);--dsw-alias-scrollbar-hover-l1: color-mix(in srgb, var(--dsu-accent, #4176e6) calc(var(--dsu-scrollbar, 0) * 55%), transparent);--dsw-alias-scrollbar-hover-l2: color-mix(in srgb, var(--dsu-accent, #4176e6) calc(var(--dsu-scrollbar, 0) * 55%), transparent)}html[data-dsu-active=\"1\"] body[data-ds-dark-theme]{background-image:linear-gradient(180deg,var(--dsu-scrim, rgb(15 17 21 / .22)),var(--dsu-scrim, rgb(15 17 21 / .22))),var(--dsu-gradient, none),var(--dsu-tone, none),var(--dsu-wallpaper, none);--dsw-alias-brand-primary: var(--dsu-dark-accent, var(--dsw-static-deepseek-400));--dsw-alias-button-primary-fill: var(--dsu-dark-accent, var(--dsw-static-deepseek-400));--dsw-alias-button-primary-hover: var(--dsu-dark-accent, var(--dsw-static-deepseek-400));--dsw-alias-brand-text: var(--dsw-static-deepseek-300);--dsw-alias-bg-base: color-mix(in srgb, var(--dsw-static-neutral-bluish-950) var(--dsu-dark-alpha, var(--dsu-surface-alpha, 50%)), transparent);--dsw-specific-sidebar-fill: color-mix(in srgb, var(--dsw-static-neutral-bluish-950) var(--dsu-sidebar-alpha, var(--dsu-dark-alpha, 50%)), transparent);--dsw-chat-surface: color-mix(in srgb, var(--dsw-static-neutral-bluish-950) var(--dsu-chat-alpha, var(--dsu-dark-alpha, 50%)), transparent);--dsw-specific-input-major: color-mix(in srgb, var(--dsw-static-neutral-bluish-850) var(--dsu-input-alpha, var(--dsu-dark-alpha, 50%)), transparent);--dsw-alias-markdown-code-block: color-mix(in srgb, var(--dsw-static-neutral-bluish-900) var(--dsu-code-alpha, var(--dsu-dark-alpha, 50%)), transparent);--dsw-alias-markdown-code-block-banner: color-mix(in srgb, var(--dsw-static-neutral-bluish-850) calc(var(--dsu-code-alpha, var(--dsu-dark-alpha, 50%)) + 10%), transparent);--dsw-alias-markdown-inline-code: color-mix(in srgb, var(--dsw-static-deepseek-900) calc(var(--dsu-code-alpha, var(--dsu-dark-alpha, 50%)) + 15%), transparent)}html[data-dsu-active=\"1\"] #custom_root{backdrop-filter:blur(var(--dsu-blur, 0px)) saturate(var(--dsu-saturate, 1.25));-webkit-backdrop-filter:blur(var(--dsu-blur, 0px)) saturate(var(--dsu-saturate, 1.25));box-shadow:inset 0 0 40px color-mix(in srgb,var(--dsw-static-neutral-bluish-950) calc(var(--dsu-vignette, 0) * 10%),transparent)}html[data-dsu-lg=\"1\"] #custom_root{backdrop-filter:none;-webkit-backdrop-filter:none}html[data-dsu-lg=\"1\"] body{background-attachment:scroll}:root{--dsu-control-h: 32px;--dsu-control-radius: 6px;--dsu-pill-radius: 999px;--dsu-label-col: 140px;--dsu-font-xs: 11px;--dsu-font-sm: 12px;--dsu-font-md: 13px;--dsu-font-lg: 16px;--dsu-space-1: 4px;--dsu-space-2: 8px;--dsu-space-3: 12px;--dsu-space-4: 16px}body{--dsu-pv-canvas: light-dark(var(--dsw-static-neutral-bluish-00), #121212);--dsu-pv-base: light-dark(var(--dsw-static-neutral-bluish-00), var(--dsw-static-neutral-bluish-950));--dsu-pv-side: light-dark(var(--dsw-static-neutral-bluish-50), var(--dsw-static-neutral-bluish-950));--dsu-pv-input: light-dark(var(--dsw-static-neutral-bluish-00), var(--dsw-static-neutral-bluish-850));--dsu-pv-ink: var(--dsw-static-neutral-bluish-1000, var(--dsw-static-neutral-bluish-950));--dsu-pv-noise: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='n' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='.05' intercept='.475'/%3E%3CfeFuncG type='linear' slope='.05' intercept='.475'/%3E%3CfeFuncB type='linear' slope='.05' intercept='.475'/%3E%3CfeFuncA type='linear' slope='0' intercept='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23n)'/%3E%3C/svg%3E\");--dsu-pv-grain: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n' x='0' y='0' width='1' height='1' color-interpolation-filters='sRGB'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.06' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='.2' intercept='.4'/%3E%3CfeFuncG type='linear' slope='.2' intercept='.4'/%3E%3CfeFuncB type='linear' slope='.2' intercept='.4'/%3E%3CfeFuncA type='linear' slope='0' intercept='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")}html[data-dsu-active=\"1\"] [data-chat-anchor-key],html[data-dsu-active=\"1\"] input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html[data-dsu-active=\"1\"] textarea,html[data-dsu-active=\"1\"] [role=dialog],html[data-dsu-active=\"1\"] [role=menu]{border-radius:var(--dsu-radius)}html[data-dsu-active=\"1\"] [role=dialog],html[data-dsu-active=\"1\"] [role=menu]{box-shadow:var(--dsu-shadow)}:is(button,[role=button],a[href],input,select,textarea,[role=tab],[role=menuitem]):focus-visible{outline:2px solid var(--dsu-accent, var(--dsw-alias-brand-primary));outline-offset:2px}html[data-dsu-active=\"1\"] input:focus-visible,html[data-dsu-active=\"1\"] textarea:focus-visible,html[data-dsu-active=\"1\"] button:not([class*=_navCell]):focus-visible,html[data-dsu-active=\"1\"] [role=button]:focus-visible{box-shadow:0 0 12px 2px color-mix(in srgb,var(--dsu-accent, #4176e6) calc(var(--dsu-focus-glow, 0) * 45%),transparent)}[class*=_navCell]:focus-visible{outline:2px solid var(--dsu-accent, var(--dsw-alias-brand-primary))!important;outline-offset:-2px!important}";
const tagId = "@linrx-223/dsh-messy-ui/custom.module.css";
if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
	const tag = document.createElement("style");
	tag.dataset.plugin = "@linrx-223/dsh-messy-ui";
	tag.dataset.pluginCss = tagId;
	tag.textContent = css;
	document.head.appendChild(tag);
}

//#endregion
//#region src/client/index.ts
/** Required services: theme (none extra), shortcuts (connection/sessions/workspaces), settings UI (slots/locale/remote settings), marketplace (remote inventory), history (layout). */
const inject = [
	"slots",
	"locale",
	"connection",
	"sessions",
	"workspaces",
	"remote",
	"remote.settings",
	"remote.pluginInventory",
	"layout"
];
/**
* Install the keydown listener for the dispatcher actions. All bindings share
* one capture-phase listener; the first action whose combo matches wins and
* the event is consumed. Standard actions dispatch first, then the one-to-one
* model shortcuts (each combo jumps to its specific model). Re-installable:
* returns the disposer.
* @param ctx - client root context (for action dispatch).
* @param shortcuts - normalized shortcut config.
* @param disabledActions - actions to skip entirely (cross-feature gating: an
* action whose target feature is not mounted is never dispatched).
* @returns the disposer removing the listener.
*/
function installShortcuts(ctx, shortcuts, disabledActions = new Set()) {
	const combos = buildShortcutMap(shortcuts);
	const actions = Object.keys(SHORTCUT_HANDLERS).filter((action) => !disabledActions.has(action));
	const modelShortcuts = shortcuts.modelShortcuts.map((entry) => ({
		entry,
		combo: parseKeyCombo(entry.combo)
	})).filter((item) => item.combo !== null);
	const enabled = actions.some((action) => comboEnabled(combos[action])) || modelShortcuts.length > 0;
	if (!enabled) return () => {};
	const handler = (event) => {
		if (isEditableTarget(event.target) && !(event.ctrlKey || event.metaKey)) return;
		for (const action of actions) {
			const combo = combos[action];
			if (combo === null || !matchesKeyCombo(combo, event)) continue;
			event.preventDefault();
			event.stopPropagation();
			const handler$1 = SHORTCUT_HANDLERS[action];
			if (handler$1 === void 0) continue;
			Promise.resolve(handler$1(ctx, shortcuts)).catch(() => {});
			return;
		}
		for (const { entry, combo } of modelShortcuts) {
			if (!matchesKeyCombo(combo, event)) continue;
			event.preventDefault();
			event.stopPropagation();
			Promise.resolve(selectModelDirect(ctx, entry.provider, entry.model)).catch(() => {});
			return;
		}
	};
	window.addEventListener("keydown", handler, true);
	return () => window.removeEventListener("keydown", handler, true);
}
/**
* Client plugin body: mount each enabled feature (appearance / shortcuts /
* usage / marketplace / history / markdown). The loader config's `features`
* whitelist decides which features register; absent = everything.
* @param ctx - client root context.
* @param config - profile-level plugin config (partial over the preset).
*/
function apply(ctx, config) {
	const settingsRemote = ctx.remote.settings;
	const scope = createSettingsScope(settingsRemote, config);
	const presetId = typeof config?.preset === "string" ? config.preset : "";
	const presetConfig = resolvePreset(presetId);
	const normalized = normalizeConfig(config, presetConfig);
	const overlay = { pinnedBlur: hasExplicitBlur(config, presetConfig) };
	ctx.effect(() => {
		const syncColorScheme = () => {
			const dark = document.body.hasAttribute("data-ds-dark-theme");
			document.documentElement.style.colorScheme = dark ? "dark" : "light";
		};
		syncColorScheme();
		const observer = new MutationObserver(syncColorScheme);
		observer.observe(document.body, {
			attributes: true,
			attributeFilter: ["data-ds-dark-theme"]
		});
		return () => {
			observer.disconnect();
		};
	}, "ui-custom: color-scheme follows the active theme");
	const motionEngine = installConversationEntrance({
		getState: () => {
			const snapshot = scope.getSnapshot();
			const sessionList = ctx.sessions.list.getSnapshot();
			const blank = sessionList.current !== void 0 && sessionList.byId[sessionList.current]?.blank === true;
			const motionOn = resolveFeatures(snapshot.value ?? {}).has("motion");
			if (snapshot.status === "ready" && snapshot.value !== void 0) {
				const value = snapshot.value;
				return {
					transcript: motionOn && (value.motionEnabled ?? true),
					sidebar: motionOn && (value.sidebarMotionEnabled ?? true),
					selection: motionOn && (value.selectionMotionEnabled ?? true),
					newChat: motionOn && (value.newChatMotionEnabled ?? true),
					style: isMotionStyle(value.motionStyle) ? value.motionStyle : DEFAULT_MOTION_STYLE,
					sidebarStyle: isSidebarMotionStyle(value.sidebarMotionStyle) ? value.sidebarMotionStyle : DEFAULT_SIDEBAR_MOTION_STYLE,
					newChatStyle: isNewChatMotionStyle(value.newChatMotionStyle) ? value.newChatMotionStyle : DEFAULT_NEW_CHAT_MOTION_STYLE,
					blank
				};
			}
			const fallback = snapshot.status === "unavailable";
			return {
				transcript: fallback,
				sidebar: fallback,
				selection: fallback,
				newChat: fallback,
				style: DEFAULT_MOTION_STYLE,
				sidebarStyle: DEFAULT_SIDEBAR_MOTION_STYLE,
				newChatStyle: DEFAULT_NEW_CHAT_MOTION_STYLE,
				blank
			};
		},
		subscribe: (listener) => {
			const unsubscribeScope = scope.subscribe(listener);
			const unsubscribeSessions$1 = ctx.sessions.list.subscribe(listener);
			return () => {
				unsubscribeScope();
				unsubscribeSessions$1();
			};
		}
	});
	ctx.effect(() => motionEngine.dispose, "ui-custom: motion engine teardown");
	const syncSettingsMotion = () => {
		const snapshot = scope.getSnapshot();
		const on = snapshot.status === "ready" && snapshot.value !== void 0 ? resolveFeatures(snapshot.value).has("motion") && (snapshot.value.settingsMotionEnabled ?? true) : true;
		document.documentElement.dataset.dsuSettingsMotion = on ? "on" : "off";
	};
	syncSettingsMotion();
	ctx.effect(() => scope.subscribe(syncSettingsMotion), "ui-custom: settings-motion gate sync");
	let lastSessionId;
	const syncSession = () => {
		const current = ctx.sessions.list.getSnapshot().current;
		if (current === lastSessionId) return;
		lastSessionId = current;
		if (current !== void 0) motionEngine.notifySessionSwitch();
	};
	syncSession();
	const unsubscribeSessions = ctx.sessions.list.subscribe(syncSession);
	ctx.effect(() => unsubscribeSessions, "ui-custom: session switch signal");
	let featuresRegistered = false;
	const registerFeatures = () => {
		if (featuresRegistered) return;
		const snapshot = scope.getSnapshot();
		if (snapshot.status !== "ready" || snapshot.value === void 0) return;
		featuresRegistered = true;
		const features = resolveFeatures(snapshot.value);
		const enabled = (feature) => features.has(feature);
		if (enabled("appearance")) applyConfig(normalized);
		if (enabled("shortcuts")) ctx.effect(() => ctx.locale.register(NS, {
			zh: zh$7,
			en: en$7
		}), "ui-custom: section dictionaries");
		if (enabled("usage")) ctx.effect(() => ctx.locale.register(USAGE_NS, {
			zh: zh$6,
			en: en$6
		}), "ui-custom: usage dictionaries");
		if (enabled("appearance")) ctx.effect(() => ctx.locale.register(APPEARANCE_NS, {
			zh: zh$5,
			en: en$5
		}), "ui-custom: appearance dictionaries");
		if (enabled("marketplace")) ctx.effect(() => ctx.locale.register(MARKETPLACE_NS, {
			zh: zh$4,
			en: en$4
		}), "ui-custom: marketplace dictionaries");
		if (enabled("history")) {
			ctx.effect(() => ctx.locale.register(HISTORY_NS, {
				zh: zh$3,
				en: en$3
			}), "ui-custom: history dictionaries");
			ctx.effect(() => ctx.locale.register(PIN_NS, {
				zh: zh$2,
				en: en$2
			}), "ui-custom: pin dictionaries");
		}
		if (enabled("markdown")) ctx.effect(() => ctx.locale.register(MARKDOWN_NS, {
			zh: zh$1,
			en: en$1
		}), "ui-custom: markdown dictionaries");
		if (enabled("appearance")) {
			const appearanceT = ctx.locale.bind(APPEARANCE_NS);
			const applyTheme = () => {
				const snapshot$1 = scope.getSnapshot();
				const user = snapshot$1.user;
				const explicitDark = typeof user === "object" && user !== null && "darkSurfaceOpacity" in user;
				let effective;
				if (snapshot$1.value === void 0) effective = void 0;
				else if (explicitDark) effective = snapshot$1.value;
				else {
					const { darkSurfaceOpacity: _inherited,...rest } = snapshot$1.value;
					effective = {
						...rest,
						darkSurfaceOpacity: void 0
					};
				}
				applyConfig(configFromThemeSection(normalized, effective, overlay));
			};
			applyTheme();
			ctx.effect(() => scope.subscribe(applyTheme), "ui-custom: theme settings sync");
			const appearance = new AppearanceSettingsController(scope, normalized, (config$1) => applyConfig(config$1), overlay);
			const { dispose: disposeAppearance, actions: appearanceActions } = appearance.mount();
			ctx.effect(() => () => disposeAppearance(), "ui-custom: appearance settings scope");
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "appearance",
				order: 10,
				label: () => appearanceT("nav"),
				locale: APPEARANCE_NS,
				children: { "settings.appearance.item": {
					kind: "list",
					scope: "root"
				} },
				inject: () => ({
					hooks: { appearance: appearance.store },
					...appearanceActions,
					setLiquid: (field, value) => scope.set(field, value),
					previewLiquid: (field, value) => {
						previewLiquidGlass(field, value);
					},
					resetLiquid: () => scope.unsetMany(LG_FIELDS),
					applyLiquidPreset: (presetId$1) => {
						const preset = LG_PRESETS.find((entry) => entry.id === presetId$1);
						if (preset === void 0) return;
						flashLiquidPresetTransition();
						return scope.setMany(Object.entries(preset.values));
					}
				})
			}, AppearanceSection));
			const reopenSettings = () => {
				const account = [...document.querySelectorAll("button")].find((el) => {
					const label = el.getAttribute("aria-label") ?? "";
					return label.includes("账号") || label.toLowerCase().includes("account");
				});
				account?.click();
				window.setTimeout(() => {
					const items = [...document.querySelectorAll("[role=menu] [role=menuitem]")];
					const settingsItem = items.find((el) => /^(设置|Settings|設定)/.test((el.textContent ?? "").trim())) ?? items[0];
					settingsItem?.click();
					window.setTimeout(() => {
						const label = appearanceT("nav");
						for (const row of document.querySelectorAll("button")) if ((row.textContent ?? "").trim() === label) {
							row.click();
							return;
						}
					}, 120);
				}, 120);
			};
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "ui-custom-preview",
				order: 90,
				locale: APPEARANCE_NS,
				inject: () => ({
					hooks: { previewVisible: previewBar },
					onExit: () => {
						previewBar.hide();
						reopenSettings();
					}
				})
			}, PreviewBar));
		}
		if (enabled("shortcuts")) {
			const t = ctx.locale.bind(NS);
			let disposeShortcuts;
			const applyShortcuts = () => {
				disposeShortcuts?.();
				const section = scope.getSnapshot().value;
				const shortcuts = {
					newConversation: section?.newConversation ?? normalized.shortcuts.newConversation,
					switchModel: section?.switchModel ?? normalized.shortcuts.switchModel,
					cycleThinking: section?.cycleThinking ?? normalized.shortcuts.cycleThinking,
					sendMessage: section?.sendMessage ?? normalized.shortcuts.sendMessage,
					newline: section?.newline ?? normalized.shortcuts.newline,
					usagePanel: section?.usagePanel ?? normalized.shortcuts.usagePanel,
					defaultWorkspace: section?.defaultWorkspace ?? normalized.shortcuts.defaultWorkspace,
					modelShortcuts: section?.modelShortcuts ?? normalized.shortcuts.modelShortcuts
				};
				const disposeActions = installShortcuts(ctx, shortcuts, enabled("usage") ? void 0 : new Set(["usagePanel"]));
				const disposeComposer = installComposerInput(shortcuts);
				disposeShortcuts = () => {
					disposeActions();
					disposeComposer();
				};
			};
			applyShortcuts();
			ctx.effect(() => scope.subscribe(applyShortcuts), "ui-custom: shortcut settings sync");
			ctx.effect(() => () => disposeShortcuts?.(), "ui-custom: shortcut listener teardown");
			const controller = new ShortcutsSettingsController(scope, normalized.shortcuts, () => modelCatalogOptions(ctx));
			const { dispose: disposeScope, actions } = controller.mount();
			ctx.effect(() => () => disposeScope(), "ui-custom: shortcut settings scope");
			controller.refreshModels();
			const unsubscribeModels = ctx.sessions.list.subscribe(() => {
				controller.refreshModels();
			});
			ctx.effect(() => () => unsubscribeModels(), "ui-custom: model catalog sync");
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "shortcuts",
				order: 20,
				label: () => t("nav"),
				locale: NS,
				inject: () => ({
					hooks: {
						shortcuts: controller.store,
						workspaces: ctx.workspaces.list,
						models: controller.models
					},
					usageAvailable: enabled("usage"),
					...actions
				})
			}, ShortcutsSection));
		}
		if (enabled("usage")) {
			const usageT = ctx.locale.bind(USAGE_NS);
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "usage",
				order: 25,
				label: () => usageT("nav"),
				locale: USAGE_NS,
				inject: () => ({ hooks: { sessions: ctx.sessions.list } })
			}, UsageSection));
			ctx.slots.inject("shell.overlay", () => ctx.slots.register({
				name: "shell.overlay",
				id: "ui-custom-usage",
				order: 100,
				locale: USAGE_NS,
				inject: () => ({ hooks: {
					sessions: ctx.sessions.list,
					usageVisible: usageOverlay
				} })
			}, UsageOverlay));
		}
		if (enabled("marketplace")) {
			const marketplaceT = ctx.locale.bind(MARKETPLACE_NS);
			const marketplace = new MarketplaceController(async () => {
				const result = await ctx.remote.pluginInventory.list();
				if (!result.ok) return [];
				return result.value.entries.map((entry) => entry.moduleName);
			}, () => {
				const setting = scope.getSnapshot().value?.marketplaceUrl;
				return deriveMarketplaceSources(setting !== void 0 && setting.trim() !== "" ? setting : DEFAULT_MARKETPLACE_URL);
			}, () => scope.getSnapshot().value?.discoverGitHub ?? false, () => scope.getSnapshot().value?.discoverSort === "date" ? "date" : "stars", () => {
				const raw = scope.getSnapshot().value?.discoverLimit;
				return typeof raw === "number" && Number.isFinite(raw) ? Math.min(100, Math.max(1, Math.round(raw))) : 30;
			});
			let lastMarketplaceKey;
			const applyMarketplace = () => {
				const section = scope.getSnapshot().value;
				const key = `${section?.marketplaceUrl ?? ""}|${section?.discoverGitHub ?? false}|${section?.discoverSort ?? "stars"}|${section?.discoverLimit ?? 30}`;
				if (key === lastMarketplaceKey) return;
				lastMarketplaceKey = key;
				marketplace.refresh();
			};
			ctx.effect(() => scope.subscribe(applyMarketplace), "ui-custom: marketplace source sync");
			ctx.slots.inject("settings.plugins.tab", () => ctx.slots.register({
				name: "settings.plugins.tab",
				id: "marketplace",
				order: 30,
				label: () => marketplaceT("tab"),
				locale: MARKETPLACE_NS,
				inject: () => ({
					...marketplace.mount(),
					setDiscoverSort: (sort) => {
						scope.set("discoverSort", sort);
					},
					setDiscoverLimit: (limit) => {
						scope.set("discoverLimit", limit);
					}
				})
			}, MarketplaceTab));
		}
		if (enabled("history")) {
			ctx.slots.inject("details", () => ctx.slots.register({
				name: "details",
				priority: -1,
				locale: HISTORY_NS,
				inject: (sessionId) => ({
					loadOlder: () => {
						ctx.sessions.binding(sessionId)?.session.loadOlder();
					},
					sessionId,
					hooks: {
						historyLimit: scope,
						historyPosition: scope,
						pinnedTurns: scope
					}
				})
			}, HistoryStrip));
			ctx.slots.inject("conversation.chat.assistant-actions", () => ctx.slots.register({
				name: "conversation.chat.assistant-actions",
				id: "ui-custom-pin",
				order: 5,
				locale: PIN_NS,
				inject: (sessionId) => {
					const togglePin = (turn) => {
						const record = scope.getSnapshot().value?.pinnedTurns ?? {};
						const current = record[sessionId] ?? [];
						const next = current.includes(turn) ? current.filter((n) => n !== turn) : [...current, turn].sort((a, b) => a - b);
						const updated = { ...record };
						if (next.length === 0) delete updated[sessionId];
						else updated[sessionId] = next;
						if (Object.keys(updated).length === 0) scope.unset("pinnedTurns");
						else scope.set("pinnedTurns", updated);
					};
					return {
						sessionId,
						hooks: {
							position: scope,
							pinnedTurns: scope
						},
						togglePin
					};
				}
			}, PinTurnAction));
			ctx.slots.inject("settings.general.item", () => ctx.slots.register({
				name: "settings.general.item",
				id: "ui-custom-history-position",
				order: 40,
				locale: HISTORY_NS,
				inject: () => ({
					hooks: { historyPosition: scope },
					setHistoryPosition: (position) => {
						scope.set("historyPosition", position);
					}
				})
			}, HistoryPositionRow));
			ctx.slots.inject("settings.general.item", () => ctx.slots.register({
				name: "settings.general.item",
				id: "ui-custom-history-limit",
				order: 50,
				locale: HISTORY_NS,
				inject: () => ({
					hooks: { historyLimit: scope },
					setHistoryLimit: (limit) => {
						scope.set("historyLimit", limit);
					}
				})
			}, HistoryLimitRow));
		}
		if (enabled("markdown")) {
			const markdownT = ctx.locale.bind(MARKDOWN_NS);
			ctx.slots.inject("settings.general.item", () => ctx.slots.register({
				name: "settings.general.item",
				id: "ui-custom-md-render",
				order: 55,
				locale: MARKDOWN_NS,
				inject: () => ({
					hooks: { mdRender: scope },
					setRenderUserMarkdown: (enabled$1) => {
						scope.set("renderUserMarkdown", enabled$1);
					}
				})
			}, MarkdownRenderRow));
			ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
				name: "conversation.chat.node",
				key: "user",
				priority: -1,
				locale: "conversation",
				inject: () => ({
					hooks: { mdRender: scope },
					imageAlt: markdownT("imageAlt"),
					imageError: markdownT("imageError")
				})
			}, UserMarkdownNodeView));
			ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
				name: "conversation.chat.node",
				key: "steering",
				priority: -1,
				locale: "conversation",
				inject: () => ({
					hooks: { mdRender: scope },
					imageAlt: markdownT("imageAlt"),
					imageError: markdownT("imageError")
				})
			}, UserMarkdownNodeView));
		}
		if (enabled("motion")) {
			ctx.effect(() => ctx.locale.register(MOTION_NS, {
				zh,
				en
			}), "ui-custom: motion dictionaries");
			const motionT = ctx.locale.bind(MOTION_NS);
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "motion",
				order: 30,
				label: () => motionT("nav"),
				locale: MOTION_NS,
				inject: () => ({
					hooks: { motion: scope },
					setMotionEnabled: (value) => {
						scope.set("motionEnabled", value);
					},
					setMotionStyle: (style) => {
						scope.set("motionStyle", style);
					},
					setSidebarMotionEnabled: (value) => {
						scope.set("sidebarMotionEnabled", value);
					},
					setSidebarMotionStyle: (style) => {
						scope.set("sidebarMotionStyle", style);
					},
					setSelectionMotionEnabled: (value) => {
						scope.set("selectionMotionEnabled", value);
					},
					setNewChatMotionEnabled: (value) => {
						scope.set("newChatMotionEnabled", value);
					},
					setNewChatMotionStyle: (style) => {
						scope.set("newChatMotionStyle", style);
					},
					setSettingsMotionEnabled: (value) => {
						scope.set("settingsMotionEnabled", value);
					},
					applyMotionPreset: (presetId$1) => {
						if (!isMotionPresetId(presetId$1)) return;
						const config$1 = MOTION_PRESETS.find((preset) => preset.id === presetId$1)?.config;
						if (config$1 === void 0) return;
						scope.setMany([
							["motionEnabled", config$1.motionEnabled],
							["motionStyle", config$1.motionStyle],
							["sidebarMotionEnabled", config$1.sidebarMotionEnabled],
							["sidebarMotionStyle", config$1.sidebarMotionStyle],
							["selectionMotionEnabled", config$1.selectionMotionEnabled],
							["newChatMotionEnabled", config$1.newChatMotionEnabled],
							["newChatMotionStyle", config$1.newChatMotionStyle],
							["settingsMotionEnabled", config$1.settingsMotionEnabled]
						]);
					}
				})
			}, MotionSection));
		}
	};
	registerFeatures();
	if (!featuresRegistered) {
		const disposeRegistration = scope.subscribe(() => {
			registerFeatures();
		});
		ctx.effect(() => disposeRegistration, "ui-custom: feature registration waiter");
	}
	ctx.get("connection");
}

//#endregion
exports.CONFIG_KEYS = CONFIG_KEYS;
exports.DEFAULTS = DEFAULTS;
exports.FEATURES = FEATURES;
exports.PRESETS = PRESETS;
exports.PRESET_MAP = PRESET_MAP;
exports.SHORTCUT_ACTIONS = SHORTCUT_ACTIONS;
exports.SHORTCUT_DEFAULTS = SHORTCUT_DEFAULTS;
exports.apply = apply;
exports.buildShortcutMap = buildShortcutMap;
exports.clampNumber = clampNumber;
exports.cleanString = cleanString;
exports.cycleThinking = cycleThinking;
exports.inject = inject;
exports.keyToToken = keyToToken;
exports.matchesKeyCombo = matchesKeyCombo;
exports.modelCatalogOptions = modelCatalogOptions;
exports.newConversation = newConversation;
exports.normalizeConfig = normalizeConfig;
exports.parseKeyCombo = parseKeyCombo;
exports.resolveFeatures = resolveFeatures;
exports.resolvePreset = resolvePreset;
exports.selectModelDirect = selectModelDirect;
exports.specFromEvent = specFromEvent;
exports.switchModel = switchModel;
//# sourceMappingURL=client.js.map
return module.exports;
	}
});
