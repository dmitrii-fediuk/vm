// 2026-11-29 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const REPO_ROOT = path.resolve(__dirname, '..');
const COMMON_SCRIPT = path.resolve(REPO_ROOT, 's', 'Google', 'Gemini', 'common.js');
const NEW_SCRIPT = path.resolve(REPO_ROOT, 's', 'Google', 'Gemini', 'new.js');
const RAW_PREFIX = 'https://raw.githubusercontent.com/dmitrii-fediuk/vm/main/';
const HEADLESS_ROOT = 'C:/tools/chrome-headless-shell';
/**
 * @used-by {@link evaluateGeminiStyles}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const buildFixtureHtml = (injectedCss, mode) => {
	const windowCls = 'task' === mode
		? 'show-lm-background lm-canvas-styling is-remy-mode center-input-layout'
		: 'show-lm-background lm-canvas-styling center-input-layout';
	return [
		'<!doctype html>',
		'<html><head><meta charset="utf-8">',
		'<style>',
		':root .light-theme{--bard-color-lm-glow-chat:#9dd2ff;--bard-color-lm-glow-task-base:#3186ff;--bard-color-lm-glow-task-mid:#5259fd;--bard-color-lm-glow-bloom:#fff;--bard-color-surface-dim-tmp:#f0f4f8;--bard-color-sidenav-background-desktop:#e9eef6;}',
		':where(.theme-host){--lumi-sys-color--surface:#faf9f9;--lumi-sys-color--surface-accent:#9dd2ff;--lumi-sys-color--surface-background:#fdfcfc;--lumi-sys-color--surface-bright:#fff;}',
		':root :where(.theme-host):where(.zero-state-theme){--bard-color-synthetic--chat-window-surface:var(--bard-color-surface-dim-tmp);}',
		'body{background-color:var(--bard-color-synthetic--chat-window-surface);margin:0;}',
		'body.lm-component-theme{background-color:var(--lumi-sys-color--surface);}',
		'.mat-sidenav-container{background-color:var(--lumi-sys-color--surface);}',
		'.lr26 bard-sidenav.collapsed{background-color:var(--lumi-sys-color--surface);}',
		'.autosuggest-scrim{background-color:var(--lumi-sys-color--surface);}',
		'[_nghost-ng-c4128529626] .lm-glow[_ngcontent-ng-c4128529626]{display:block;position:absolute;inset:0;z-index:-1;}',
		'.show-lm-background[_nghost-ng-c4128529626] .lm-glow[_ngcontent-ng-c4128529626]:before{content:"";--lm-glow-body-base:var(--bard-color-lm-glow-chat);--lm-glow-body-mid:var(--bard-color-lm-glow-chat);background:radial-gradient(ellipse 42% 100% at 66% 81%,var(--lm-glow-body-base) 0,var(--lm-glow-body-mid) 50%,var(--lm-glow-body-base) 100%);}',
		'.show-lm-background.is-remy-mode[_nghost-ng-c4128529626] .lm-glow[_ngcontent-ng-c4128529626]:before{--lm-glow-body-base:var(--bard-color-lm-glow-task-base);--lm-glow-body-mid:var(--bard-color-lm-glow-task-mid);}',
		'.show-lm-background[_nghost-ng-c4128529626] .lm-glow[_ngcontent-ng-c4128529626]:after{content:"";background:var(--bard-color-lm-glow-bloom);opacity:.5;}',
		'chat-loading-animation{display:block;opacity:0;}',
		'chat-loading-animation.processing{opacity:1;}',
		'chat-loading-animation .gradient-strip{background:repeating-linear-gradient(180deg,#3c90ff 0,#ad72ff 10%,#f96bd6 20%);}',
		':where(.lm-component-theme) .input-gradient.input-gradient-overlay:has(>.in-conv-flow-bar>.prompt-flow-bar):after{content:"";display:block;background:radial-gradient(ellipse 130% 100% at center top,transparent 45%,var(--lumi-sys-color--surface-accent) 100%);}',
		'</style>',
		`<style id="vm-common">${injectedCss}</style>`,
		'</head>',
		'<body class="lr26 light-theme lm-component-theme theme-host zero-state-theme">',
		'<div class="mat-sidenav-container">',
		'<bard-sidenav class="collapsed"></bard-sidenav>',
		'<chat-loading-animation class="processing"><div class="gradient-strip"></div></chat-loading-animation>',
		`<chat-window _nghost-ng-c4128529626="" class="${windowCls}">`,
		'<div _ngcontent-ng-c4128529626="" class="lm-glow"></div>',
		'<div class="autosuggest-scrim"></div>',
		'<input-container class="input-gradient input-gradient-overlay"><div class="in-conv-flow-bar"><div class="prompt-flow-bar"></div></div><chat-spark-toggle></chat-spark-toggle></input-container>',
		'</chat-window>',
		'</div>',
		'<pre id="probe"></pre>',
		'<script>',
		'const pick = (s, p) => { const el = document.querySelector(s); return p ? getComputedStyle(el, p) : getComputedStyle(el); };',
		'const res = {',
		'  autosuggestBg: pick(".autosuggest-scrim").backgroundColor,',
		'  bodyBg: pick("body").backgroundColor,',
		'  chatToggleDisplay: pick("chat-spark-toggle").display,',
		'  inputOverlayAfterDisplay: pick(".input-gradient-overlay", "::after").display,',
		'  lmGlowDisplay: pick(".lm-glow").display,',
		'  loadingAnimDisplay: pick("chat-loading-animation").display,',
		'  lumiSurface: pick("body").getPropertyValue("--lumi-sys-color--surface").trim(),',
		'  sidenavBg: pick("bard-sidenav").backgroundColor,',
		'  sidenavContainerBg: pick(".mat-sidenav-container").backgroundColor,',
		'  zeroSurface: pick("body").getPropertyValue("--bard-color-synthetic--chat-window-surface").trim()',
		'};',
		'document.getElementById("probe").textContent = JSON.stringify(res);',
		'</script>',
		'</body></html>'
	].join('');
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @used-by {@link evaluateRuntimeScenario}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const buildRuntimeHtml = ({bodyHtml, headCss, headHtml = '', postBootJs, preBootJs = '', scriptPaths}) => {
	const bundles = scriptPaths.map(p => _bundleUserscript(p));
	const runner = [
		'const __vmStyles = [];',
		'globalThis.GM_addStyle = css => {',
		'  const el = document.createElement("style");',
		'  el.setAttribute("data-vm-injected", "1");',
		'  el.textContent = String(css);',
		'  (document.head || document.documentElement).appendChild(el);',
		'  __vmStyles.push(el);',
		'  return el;',
		'};'
	].join('\n');
	return [
		'<!doctype html>',
		`<html><head><meta charset="utf-8">${headHtml}<style>${headCss}</style></head>`,
		`<body class="lr26 light-theme lm-component-theme theme-host zero-state-theme">${bodyHtml}`,
		'<pre id="probe"></pre>',
		`<script>${runner}</script>`,
		preBootJs ? `<script>${preBootJs}</script>` : '',
		...bundles.map(code => `<script>(() => {\n${code}\n})();</script>`),
		`<script>${postBootJs}</script>`,
		'</body></html>'
	].join('');
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @used-by {@link evaluateGeminiStyles}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const collectCommonStyles = () => {
	const styles = [];
	const prevAddStyle = globalThis.GM_addStyle;
	const prevDoc = globalThis.document;
	const prevTheme = globalThis.dfGeminiTheme;
	globalThis.GM_addStyle = css => {
		styles.push(String(css));
		return {remove: () => null};
	};
	globalThis.document = {
		documentElement: {},
		querySelector: s => 'string' === typeof s && s.includes('chat-window') ? {} : null
	};
	delete globalThis.dfGeminiTheme;
	try {
		for (const p of _resolveRequirePaths(COMMON_SCRIPT)) {
			delete require.cache[p];
			require(p);
		}
		delete require.cache[COMMON_SCRIPT];
		require(COMMON_SCRIPT);
	}
	finally {
		if ('undefined' === typeof prevAddStyle) {
			delete globalThis.GM_addStyle;
		}
		else {
			globalThis.GM_addStyle = prevAddStyle;
		}
		if ('undefined' === typeof prevDoc) {
			delete globalThis.document;
		}
		else {
			globalThis.document = prevDoc;
		}
		if ('undefined' === typeof prevTheme) {
			delete globalThis.dfGeminiTheme;
		}
		else {
			globalThis.dfGeminiTheme = prevTheme;
		}
	}
	return styles.join('\n');
};
/**
 * @used-by node:test
 * @used-by {@link import('./google-gemini.test.js')}
 */
const evaluateGeminiStyles = mode => {
	const css = collectCommonStyles();
	const html = buildFixtureHtml(css, mode);
	return _runHeadlessProbe(html);
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @used-by node:test
 * @used-by {@link import('./google-gemini.test.js')}
 */
const evaluateRuntimeScenario = spec => _runHeadlessProbe(buildRuntimeHtml(spec));
/**
 * @used-by {@link _runHeadlessProbe}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const resolveHeadlessShell = () => {
	let r = process.env.CHROME_HEADLESS_SHELL || '';
	if (!r || !fs.existsSync(r)) {
		const versions = fs.readdirSync(HEADLESS_ROOT).sort().reverse();
		const found = versions
			.map(v => path.join(HEADLESS_ROOT, v, 'chrome-headless-shell.exe'))
			.find(p => fs.existsSync(p));
		assert.ok(found, `chrome-headless-shell.exe not found under ${HEADLESS_ROOT}`);
		r = found;
	}
	return r;
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @private
 * @used-by {@link buildRuntimeHtml}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const _bundleUserscript = scriptPath => {
	const parts = _resolveRequirePaths(scriptPath).map(p => fs.readFileSync(p, 'utf8'));
	parts.push(fs.readFileSync(scriptPath, 'utf8'));
	return parts.join('\n');
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @private
 * @used-by {@link _bundleUserscript}
 * @used-by {@link collectCommonStyles}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const _resolveRequirePaths = scriptPath => {
	const src = fs.readFileSync(scriptPath, 'utf8');
	const matches = [...src.matchAll(/^\/\/\s*@require\s+(\S+)\s*$/gm)];
	return matches.map(m => {
		const url = m[1];
		assert.ok(url.startsWith(RAW_PREFIX), `@require URL must point to repo raw main: ${url}`);
		const localPath = path.resolve(REPO_ROOT, url.slice(RAW_PREFIX.length));
		assert.ok(fs.existsSync(localPath), `Missing @require target on disk: ${localPath}`);
		return localPath;
	});
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @private
 * @used-by {@link evaluateGeminiStyles}
 * @used-by {@link evaluateRuntimeScenario}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const _runHeadlessProbe = html => {
	const dataUrl = `data:text/html;base64,${Buffer.from(html, 'utf8').toString('base64')}`;
	const exe = resolveHeadlessShell();
	const dom = execFileSync(exe, ['--disable-gpu', '--no-sandbox', '--virtual-time-budget=2000', '--dump-dom', dataUrl], {
		encoding: 'utf8',
		maxBuffer: 4 * 1024 * 1024,
		timeout: 30000
	});
	const match = dom.match(/<pre id="probe">([\s\S]*?)<\/pre>/);
	assert.ok(match, 'Chromium dump-dom must emit the #probe JSON payload');
	return JSON.parse(match[1]);
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
const ISLAND_BASE_CSS = [
	'html,body{margin:0;height:600px;background-color:#faf9f9;}',
	'chat-loading-animation{display:block;}',
	'[data-test-id="side-nav"]{background-color:#faf9f9;width:52px;height:600px;}',
	'[data-test-id="chat-container"]{display:flex;flex-direction:column;height:600px;width:960px;position:relative;}',
	'[data-masked-glow-tint]{display:block;position:absolute;inset:0;}',
	'[data-masked-glow-layer="body"]{display:block;background-color:#9dd2ff;}',
	'[data-masked-glow-layer="task"]{display:block;background-color:#3186ff;}',
	'[data-chat-container]{display:flex;flex-direction:column;align-items:center;height:600px;width:960px;}',
	'[data-chat-container] > div:first-child{display:flex;flex-direction:column;flex:1 1 0px;width:960px;}',
	'[data-chat-scrollport]{display:block;}',
	'[data-chat-composer-dock]{display:flex;flex-direction:column;align-items:center;flex:0 0 auto;width:960px;padding:0 12px;margin:8px 0;}',
	'[data-chat-composer-dock] > div:first-child{max-width:var(--x-maxWidth);width:100%;height:64px;}',
	'[data-chat-composer-dock] + div{display:flex;flex-direction:column;align-items:center;flex:1 0 auto;max-width:660px;width:100%;}',
	'[data-zero-state-composer-foot]{display:block;height:40px;}',
	'[data-zero-state-below-composer]{display:block;height:120px;}',
	'[data-test-id="desktop-get-app-button"],[data-test-id="g1-dynamic-advanced-upsell-button"],[data-test-id="temp-chat-button"]{display:flex;}',
	'button[aria-keyshortcuts="Control+Shift+D"]{display:flex;}',
	'span[aria-hidden="true"]{display:flex;}'
].join('');
const ISLAND_BODY_HTML = [
	'<chat-loading-animation></chat-loading-animation>',
	'<sidenav-island-host><div data-sidenav-island-root=""><div data-root-style="light"><div data-test-id="side-nav"></div></div></div></sidenav-island-host>',
	'<declared-route-island-page><div data-chat-island-root=""><div data-root-style="light">',
	'<div data-test-id="chat-container" data-zero-state="true">',
	'<div aria-hidden="true" data-masked-glow-tint="accent"><div data-masked-glow-layer="body"><div data-masked-glow-layer="task"></div></div><div data-masked-glow-layer="bloom"></div></div>',
	'<div data-zero-state-takeover-background-stage=""></div>',
	'<div><a data-test-id="desktop-get-app-button">Get app</a><a data-test-id="g1-dynamic-advanced-upsell-button">Upgrade</a><button data-test-id="temp-chat-button" type="button">Temp</button></div>',
	'<div data-chat-container="" role="region">',
	'<div><div data-chat-scrollport=""><h1>Hi Dmitrii, let\'s get into it</h1><div data-testid="zero-state-bottom-spacer"></div></div></div>',
	'<div data-zero-state-takeover-stage=""></div>',
	'<div data-chat-composer-dock="" data-composer-backing="none">',
	'<div style="--x-maxWidth: 660px;"><form><span aria-hidden="true">Ask Gemini</span><div data-test-id="prompt-input" role="textbox" contenteditable="true"></div><button data-test-id="bard-mode-menu-button" type="button">Carbon</button><button aria-label="Dictate" aria-keyshortcuts="Control+Shift+D" type="button">mic</button></form></div>',
	'</div>',
	'<div style="--x-minHeight: 0px; --x-maxWidth: 660px;"><div data-zero-state-composer-foot=""><div role="tablist"><button role="tab">Chat</button><button role="tab">Task</button></div></div><div data-zero-state-below-composer="portal"><div aria-label="Suggested prompts" role="group"></div></div></div>',
	'</div></div></div></div></declared-route-island-page>'
].join('');
test('Gemini Chat mode removes colored backgrounds and enforces white surface', () => {
	const m = evaluateGeminiStyles('chat');
	assert.strictEqual(m.lmGlowDisplay, 'none');
	assert.strictEqual(m.loadingAnimDisplay, 'none');
	assert.strictEqual(m.inputOverlayAfterDisplay, 'none');
	assert.strictEqual(m.bodyBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.sidenavBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.sidenavContainerBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.autosuggestBg, 'rgb(255, 255, 255)');
	assert.notStrictEqual(m.chatToggleDisplay, 'none');
});
test('Gemini Task mode removes colored backgrounds and enforces white surface', () => {
	const m = evaluateGeminiStyles('task');
	assert.strictEqual(m.lmGlowDisplay, 'none');
	assert.strictEqual(m.loadingAnimDisplay, 'none');
	assert.strictEqual(m.inputOverlayAfterDisplay, 'none');
	assert.strictEqual(m.bodyBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.sidenavBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.sidenavContainerBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.autosuggestBg, 'rgb(255, 255, 255)');
	assert.notStrictEqual(m.chatToggleDisplay, 'none');
});
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
test('Gemini root scripts declare modular @require theme files and auto-apply Island theme', () => {
	const commonReqs = _resolveRequirePaths(COMMON_SCRIPT);
	const newReqs = _resolveRequirePaths(NEW_SCRIPT);
	assert.ok(commonReqs.some(p => p.endsWith(path.join('theme', 'runtime.js'))));
	assert.ok(commonReqs.some(p => p.endsWith(path.join('theme', 'angular', 'common.js'))));
	assert.ok(commonReqs.some(p => p.endsWith(path.join('theme', 'island', 'common.js'))));
	assert.ok(newReqs.some(p => p.endsWith(path.join('theme', 'runtime.js'))));
	assert.ok(newReqs.some(p => p.endsWith(path.join('theme', 'angular', 'new.js'))));
	assert.ok(newReqs.some(p => p.endsWith(path.join('theme', 'island', 'new.js'))));
	const m = evaluateRuntimeScenario({
		bodyHtml: ISLAND_BODY_HTML,
		headCss: ISLAND_BASE_CSS,
		postBootJs: [
			'const cs = s => getComputedStyle(document.querySelector(s));',
			'const injected = [...document.querySelectorAll("style[data-vm-injected]")].map(s => s.textContent).join("\\n");',
			'const dockRect = document.querySelector("[data-chat-composer-dock]").getBoundingClientRect();',
			'const composerRect = document.querySelector("[data-chat-composer-dock] > div:first-child").getBoundingClientRect();',
			'document.getElementById("probe").textContent = JSON.stringify({',
			'  bodyBg: cs("body").backgroundColor,',
			'  composerMaxW: cs("[data-chat-composer-dock] > div:first-child").maxWidth,',
			'  composerW: Math.round(composerRect.width),',
			'  dockPad: cs("[data-chat-composer-dock]").padding,',
			'  dockTop: Math.round(dockRect.top),',
			'  footDisplay: cs("[data-zero-state-composer-foot]").display,',
			'  footFlexGrow: cs("[data-chat-composer-dock] + div").flexGrow,',
			'  getAppDisplay: cs("[data-test-id=\\"desktop-get-app-button\\"]").display,',
			'  glowDisplay: cs("[data-masked-glow-tint]").display,',
			'  hasAngularOnlySelector: injected.includes(".lm-glow"),',
			'  hasIslandSelector: injected.includes("[data-masked-glow-tint]"),',
			'  loadingDisplay: cs("chat-loading-animation").display,',
			'  micDisplay: cs("button[aria-keyshortcuts=\\"Control+Shift+D\\"]").display,',
			'  modeBtnDisplay: cs("[data-test-id=\\"bard-mode-menu-button\\"]").display,',
			'  placeholderDisplay: cs("[data-chat-composer-dock] span[aria-hidden=\\"true\\"]").display,',
			'  promptDisplay: cs("[data-test-id=\\"prompt-input\\"]").display,',
			'  scrollportDisplay: cs("[data-chat-scrollport]").display,',
			'  sideNavBg: cs("[data-test-id=\\"side-nav\\"]").backgroundColor,',
			'  suggestionsDisplay: cs("[data-zero-state-below-composer]").display,',
			'  tempChatDisplay: cs("[data-test-id=\\"temp-chat-button\\"]").display,',
			'  upsellDisplay: cs("[data-test-id=\\"g1-dynamic-advanced-upsell-button\\"]").display',
			'});'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, NEW_SCRIPT]
	});
	assert.strictEqual(m.hasIslandSelector, true);
	assert.strictEqual(m.hasAngularOnlySelector, false);
	assert.strictEqual(m.glowDisplay, 'none');
	assert.strictEqual(m.loadingDisplay, 'none');
	assert.strictEqual(m.bodyBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.sideNavBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.getAppDisplay, 'none');
	assert.strictEqual(m.upsellDisplay, 'none');
	assert.strictEqual(m.tempChatDisplay, 'none');
	assert.strictEqual(m.micDisplay, 'none');
	assert.strictEqual(m.placeholderDisplay, 'none');
	assert.strictEqual(m.scrollportDisplay, 'none');
	assert.strictEqual(m.suggestionsDisplay, 'none');
	assert.notStrictEqual(m.promptDisplay, 'none');
	assert.notStrictEqual(m.modeBtnDisplay, 'none');
	assert.notStrictEqual(m.footDisplay, 'none');
	assert.strictEqual(m.dockPad, '0px');
	assert.strictEqual(m.composerMaxW, '100%');
	assert.strictEqual(m.composerW, 960);
	assert.strictEqual(m.footFlexGrow, '0');
	assert.ok(400 <= m.dockTop, `Expected bottom-docked composer (>= 400px), got ${m.dockTop}px`);
});
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
test('Gemini Island theme activates on deferred document-start hydration and restores transcript on chat navigation', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: '<div id="mount"></div>',
		headCss: ISLAND_BASE_CSS,
		postBootJs: [
			`document.getElementById("mount").innerHTML = ${JSON.stringify(ISLAND_BODY_HTML)};`,
			'setTimeout(() => {',
			'  const cs = s => getComputedStyle(document.querySelector(s));',
			'  const zeroScrollport = cs("[data-chat-scrollport]").display;',
			'  const glowDisplay = cs("[data-masked-glow-tint]").display;',
			'  document.querySelector("[data-test-id=\\"chat-container\\"]").removeAttribute("data-zero-state");',
			'  const activeChatScrollport = cs("[data-chat-scrollport]").display;',
			'  document.getElementById("probe").textContent = JSON.stringify({activeChatScrollport, glowDisplay, zeroScrollport});',
			'}, 50);'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, NEW_SCRIPT]
	});
	assert.strictEqual(m.glowDisplay, 'none');
	assert.strictEqual(m.zeroScrollport, 'none');
	assert.notStrictEqual(m.activeChatScrollport, 'none');
});
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
test('Gemini Angular theme stays isolated even when shared islands stylesheet link is present', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: [
			'<bard-sidenav class="collapsed"></bard-sidenav>',
			'<chat-window class="show-lm-background"><div class="lm-glow"></div><div class="zero-state-container">Hi</div><auto-suggest></auto-suggest><div data-test-id="temp-chat-button-container"></div><input-container><div class="input-area-container"></div></input-container></chat-window>'
		].join(''),
		headCss: 'bard-sidenav{background-color:#faf9f9;}.zero-state-container,auto-suggest,[data-test-id="temp-chat-button-container"],.lm-glow{display:block;}.input-area-container{max-width:660px;width:660px;}',
		headHtml: '<link rel="prefetch" href="https://www.gstatic.com/bg3/boq-bard-web/islands/assets/islands-test.css">',
		postBootJs: [
			'const cs = s => getComputedStyle(document.querySelector(s));',
			'const injected = [...document.querySelectorAll("style[data-vm-injected]")].map(s => s.textContent).join("\\n");',
			'document.getElementById("probe").textContent = JSON.stringify({',
			'  autoSuggestDisplay: cs("auto-suggest").display,',
			'  hasAngularSelector: injected.includes(".lm-glow"),',
			'  hasIslandSelector: injected.includes("[data-masked-glow-tint]"),',
			'  inputMaxW: cs(".input-area-container").maxWidth,',
			'  lmGlowDisplay: cs(".lm-glow").display,',
			'  sidenavBg: cs("bard-sidenav").backgroundColor,',
			'  tempChatDisplay: cs("[data-test-id=\\"temp-chat-button-container\\"]").display,',
			'  zeroStateDisplay: cs(".zero-state-container").display',
			'});'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, NEW_SCRIPT]
	});
	assert.strictEqual(m.hasAngularSelector, true);
	assert.strictEqual(m.hasIslandSelector, false);
	assert.strictEqual(m.lmGlowDisplay, 'none');
	assert.strictEqual(m.zeroStateDisplay, 'none');
	assert.strictEqual(m.autoSuggestDisplay, 'none');
	assert.strictEqual(m.tempChatDisplay, 'none');
	assert.strictEqual(m.sidenavBg, 'rgb(255, 255, 255)');
	assert.strictEqual(m.inputMaxW, '100%');
});
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
test('Gemini theme runtime swaps mounted styles cleanly on dynamic Angular to Island transition', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: '<div id="host"><chat-window><div class="lm-glow"></div></chat-window></div>',
		headCss: '.lm-glow,[data-masked-glow-tint]{display:block;}',
		postBootJs: [
			'const beforeHasAngular = [...document.querySelectorAll("style[data-vm-injected]")].some(s => s.textContent.includes(".lm-glow"));',
			'document.getElementById("host").innerHTML = "<declared-route-island-page><div data-chat-island-root=\\"\\"><div data-masked-glow-tint=\\"accent\\"></div></div></declared-route-island-page>";',
			'setTimeout(() => {',
			'  const styles = [...document.querySelectorAll("style[data-vm-injected]")].map(s => s.textContent).join("\\n");',
			'  document.getElementById("probe").textContent = JSON.stringify({',
			'    afterHasAngular: styles.includes(".lm-glow"),',
			'    afterHasIsland: styles.includes("[data-masked-glow-tint]"),',
			'    beforeHasAngular,',
			'    islandGlowDisplay: getComputedStyle(document.querySelector("[data-masked-glow-tint]")).display',
			'  });',
			'}, 250);'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT]
	});
	assert.strictEqual(m.beforeHasAngular, true);
	assert.strictEqual(m.afterHasAngular, false);
	assert.strictEqual(m.afterHasIsland, true);
	assert.strictEqual(m.islandGlowDisplay, 'none');
});