// ==UserScript==
// @author Dmitrii Fediuk (https://github.com/dmitrii-fediuk)
// @grant GM_addStyle
// @homepageURL https://github.com/dmitrii-fediuk/vm/blob/main/s/Google/Gemini/chat-share.js
// @icon https://registry.npmmirror.com/@lobehub/icons-static-png/1.42.0/files/dark/gemini-color.png
// @match *://gemini.google.com/app/*
// @match *://gemini.google.com/share/*
// @match *://gemini.google.com/u/*/app/*
// @match *://gemini.google.com/u/*/share/*
// @name Google / Gemini / Chat & Share
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/runtime.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/angular/chat-share.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/island/chat-share.js
// ==/UserScript==
// 2025-08-05 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
globalThis.dfGeminiTheme.bootTheme('chat-share', {
	sharedRules: [
		`td:not(#A){all: revert !important;}`,
		`code:not(#A){color: #067D17 !important; font-family: Consolas !important; font-size: 1rem !important;}`,
		`code,pre{tab-size: 4 !important;}`,
		`code:not(.code-container){background-color: initial !important; font-weight: bold !important;}`,
		`body {font-size: 120% !important; margin: 0 .5rem !important; overflow-x: hidden !important; width: auto !important;}`,
		`h1 {font-size: 2rem !important; margin: 0 !important;}`,
		`h2 {font-size: 1.75rem !important; margin: .6rem 0 .3rem 0 !important;}`,
		`h3 {font-size: 1.5rem !important; margin: .5rem 0 .2rem 0 !important;}`,
		`h4 {font-size: 1.25rem !important; margin: .4rem 0 .15rem 0 !important;}`
	]
});