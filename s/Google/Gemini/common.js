// ==UserScript==
// @author Dmitrii Fediuk (https://github.com/dmitrii-fediuk)
// @grant GM_addStyle
// @homepageURL https://github.com/dmitrii-fediuk/vm/blob/main/s/Google/Gemini/common.js
// @icon https://registry.npmmirror.com/@lobehub/icons-static-png/1.42.0/files/dark/gemini-color.png
// @match *://gemini.google.com/*
// @name Google / Gemini / Common
// ==/UserScript==
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2025-03-28
// language=CSS
GM_addStyle([
	`.bard-logo-container`
	,`.buttons-container.referral` // 2025-05-17
	// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
	,`.input-gradient-overlay::after`
	,`.lm-glow`
	,`[data-placeholder='Ask Gemini']::after`
	,`[data-placeholder='Ask Gemini']::before`
	// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
	,`chat-loading-animation`
	// 2026-10-13
	// 2026-11-29
	// The «Task» mode.
	// I tested it today: it seems to be useless to me now.
	// 2026-12-08 I re-enabled it for another try.
	//,`chat-spark-toggle`
	,`desktop-get-app-button` // 2026-10-13
	,`g1-dynamic-upsell-button` // 2026-03-14
	,`hallucination-disclaimer` // 2026-07-17
	,`speech-dictation-mic-button`
]
	 // language=Javascript
	.join(',') + '{display: none !important;}')
;
// 2025-03-29
// language=CSS
GM_addStyle([
	'input-container'
]
	 // language=Javascript
	.join(',') + '{padding: 0 !important;}')
;
// 2026-07-17
// language=CSS
GM_addStyle([
	`chat-window::before` // 2026-07-17
]
	 // language=Javascript
	.join(',') + '{background: unset !important;}')
;
// 2026-11-29
// "Remove colored Gemini background glow and enforce white background in Chat and Task modes":
// https://github.com/dmitrii-fediuk/vm/issues/142
// language=CSS
GM_addStyle([
	`.autosuggest-scrim`
	,`.mat-sidenav-container`
	,`bard-sidenav`
	,`body`
	,`html`
]
	// language=Javascript
	.join(',') + '{background-color: white !important;}')
;
// 2026-07-17
// language=CSS
GM_addStyle([
	`*` // 2026-07-17
]
	 // language=Javascript
	.join(',') + '{transition: unset !important;}')
;
// 2025-03-28
// language=CSS
GM_addStyle([
	'.input-area-container'
]
	// language=Javascript
	.join(',') + '{' +
		// language=CSS
		['max-width', 'min-width', 'width']
			// language=Javascript
			.map(k => `${k}: 100% !important;`).join(' ') +
	'}'
);
// 2025-12-21
// language=CSS
GM_addStyle(`.ql-editor.ql-blank:before {content: '' !important;}`);
// 2026-11-29
// "Remove colored Gemini background glow and enforce white background in Chat and Task modes":
// https://github.com/dmitrii-fediuk/vm/issues/142
// language=CSS
GM_addStyle(`:root, .light-theme, .theme-host {${Object.entries({
	'--bard-color-surface-dim-tmp': 'white'
	,'--bard-color-synthetic--chat-window-surface': 'white'
	,'--lumi-sys-color--surface': 'white'
	,'--lumi-sys-color--surface-background': 'white'
}).map(([k, v]) => `${k}: ${v} !important;`).join(' ')}}`);