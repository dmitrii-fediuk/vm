// ==UserScript==
// @author Dmitrii Fediuk (https://github.com/dmitrii-fediuk)
// @grant GM_addStyle
// @homepageURL https://github.com/dmitrii-fediuk/vm/blob/main/s/Google/Gemini/chat.js
// @icon https://registry.npmmirror.com/@lobehub/icons-static-png/1.42.0/files/dark/gemini-color.png
// @match *://gemini.google.com/app/*
// @match *://gemini.google.com/u/*/app/*
// @name Google / Gemini / Chat
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/runtime.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/angular/chat.js
// @require https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/s/Google/Gemini/theme/island/chat.js
// ==/UserScript==
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
globalThis.dfGeminiTheme.bootTheme('chat');