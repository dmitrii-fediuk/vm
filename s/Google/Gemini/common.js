// ==UserScript==
// @author Dmitrii Fediuk (https://github.com/dmitrii-fediuk)
// @grant GM_addStyle
// @homepageURL https://github.com/dmitrii-fediuk/vm/blob/main/s/Google/Gemini/common.js
// @icon https://registry.npmmirror.com/@lobehub/icons-static-png/1.42.0/files/dark/gemini-color.png
// @match *://gemini.google.com/*
// @name Google / Gemini / Common
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/runtime.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/angular/common.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/island/common.js
// ==/UserScript==
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
globalThis.dfGeminiTheme.bootTheme('common', {
	sharedRules: [
		`chat-loading-animation {display: none !important;}`,
		`body, html {background-color: white !important;}`,
		`* {transition: unset !important;}`
	]
});