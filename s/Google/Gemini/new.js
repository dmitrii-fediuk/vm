// ==UserScript==
// @author Dmitrii Fediuk (https://github.com/dmitrii-fediuk)
// @grant GM_addStyle
// @homepageURL https://github.com/dmitrii-fediuk/vm/blob/main/s/Google/Gemini/new.js
// @icon https://registry.npmmirror.com/@lobehub/icons-static-png/1.42.0/files/dark/gemini-color.png
// @match *://gemini.google.com/app
// @match *://gemini.google.com/u/*/app
// @name Google / Gemini / New
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/runtime.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/angular/new.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/island/new.js
// 2025-08-03
// 1) https://g.co/gemini/share/a3117147d580
// 2) https://g.co/gemini/share/aeadd7b5e03f
// @run-at document-start
// ==/UserScript==
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
globalThis.dfGeminiTheme.bootTheme('new');