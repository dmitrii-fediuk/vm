// 2026-11-29 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {pathToFileURL} = require('node:url');
const REPO_ROOT = path.resolve(__dirname, '..');
const CHAT_SCRIPT = path.resolve(REPO_ROOT, 's', 'Google', 'Gemini', 'chat.js');
const CHAT_SHARE_SCRIPT = path.resolve(REPO_ROOT, 's', 'Google', 'Gemini', 'chat-share.js');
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
// 2026-12-24 "Remove meta-project .gitignore and resolve V2 scratch directory in Gemini tests": https://github.com/dmitrii-fediuk/vm/issues/145
/**
 * @private
 * @used-by {@link _runHeadlessProbe}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const _resolveScratchDir = () => {
	let r = '';
	let dir = REPO_ROOT;
	while (!r) {
		const cand = path.join(dir, '\ua616');
		if (fs.existsSync(cand) && fs.statSync(cand).isDirectory()) {
			r = path.join(cand, 'data', 'scratch');
		}
		else {
			const parent = path.dirname(dir);
			if (parent === dir) {
				r = path.resolve(REPO_ROOT, '\ua616', 'data', 'scratch');
			}
			else {
				dir = parent;
			}
		}
	}
	return r;
};
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
/**
 * @private
 * @used-by {@link evaluateGeminiStyles}
 * @used-by {@link evaluateRuntimeScenario}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const _runHeadlessProbe = html => {
	// 2026-12-24 "Remove meta-project .gitignore and resolve V2 scratch directory in Gemini tests": https://github.com/dmitrii-fediuk/vm/issues/145
	const scratchDir = _resolveScratchDir();
	fs.mkdirSync(scratchDir, {recursive: true});
	const tmpFile = path.join(scratchDir, `probe-${process.pid}-${crypto.randomUUID()}.html`);
	fs.writeFileSync(tmpFile, html, 'utf8');
	let dom = '';
	try {
		const exe = resolveHeadlessShell();
		dom = execFileSync(exe, ['--disable-gpu', '--no-sandbox', '--virtual-time-budget=2000', '--dump-dom', pathToFileURL(tmpFile).href], {
			encoding: 'utf8',
			maxBuffer: 4 * 1024 * 1024,
			timeout: 30000
		});
	}
	finally {
		fs.rmSync(tmpFile, {force: true});
	}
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
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
const ISLAND_ACTIVE_CHAT_CSS = [
	'html,body{margin:0;height:462px;background-color:#faf9f9;}',
	'bard-sidenav-container{display:flex;flex-direction:row;height:462px;}',
	'sidenav-island-host{display:block;width:52px;height:462px;}',
	'bard-sidenav-content{display:flex;flex:1 1 0%;height:462px;}',
	'.route-rel{position:relative;overflow:hidden;width:960px;}',
	'.route-abs{position:absolute;inset:0;}',
	'[data-test-id="side-nav"]{background-color:#faf9f9;width:52px;height:462px;}',
	'[data-chat-container]{display:flex;flex-direction:column;position:relative;height:462px;width:960px;}',
	'[data-chat-container] > div:first-child{position:absolute;inset:0;height:462px;overflow:hidden;}',
	'[data-chat-scrollport]{height:462px;overflow-y:scroll;}',
	// 2026-12-24 "Remove side margins on Gemini response text across Angular and Island themes": https://github.com/dmitrii-fediuk/vm/issues/146
	'article[aria-label="Conversation"]{width:960px;box-sizing:border-box;padding-inline:24px;}',
	'article[aria-label="Conversation"] > div{max-width:var(--x-maxWidth);width:100%;margin-inline:auto;}',
	'[data-test-id="user-query"]{display:flex;flex-direction:column;align-items:flex-end;width:100%;}',
	'[data-testid="user-prompt-bubble"]{background-color:#f2f0f0;border-radius:40px;padding:20px 28px;width:90px;}',
	'[data-test-id="model-response"]{display:flex;flex-direction:column;font-family:"Google Sans Flex",sans-serif;padding:8px 16px;margin-inline:-16px;}',
	'[data-testid="chat-response-action-bar"]{margin-inline-start:-8px;}',
	'[data-testid="response-copy-button"] span[aria-hidden="true"]{font-family:"Material Symbols Outlined";}',
	'[data-chat-composer-dock]{display:flex;flex-direction:column;align-items:center;position:relative;width:960px;padding:0 12px;}',
	'[data-chat-composer-dock]::before{content:"";display:block;position:absolute;inset:0;background-image:linear-gradient(rgba(0,0,0,0),#faf9f9);}',
	'[data-chat-composer-dock] > div{max-width:var(--x-maxWidth);width:100%;}',
	'[data-chat-composer-dock] > p{display:block;padding:16px 0;margin:0;}',
	'[data-test-id="top-bar-share-button"],[data-test-id="conversation-actions-menu-icon-button"],[data-testid="chat-header-clearance"]{display:flex;height:40px;}',
	'[data-testid="chat-response-action-bar"] button{display:inline-flex;}'
].join('');
const ISLAND_ACTIVE_CHAT_HTML = [
	'<chat-app><bard-sidenav-container>',
	'<sidenav-island-host><div data-sidenav-island-root=""><div data-root-style="light"><div data-test-id="side-nav"></div></div></div></sidenav-island-host>',
	'<bard-sidenav-content><div class="route-rel"><div class="route-abs"><declared-route-island-page><div data-chat-island-root=""><div data-root-style="light">',
	'<div data-test-id="chat-container">',
	'<div><button data-test-id="top-bar-share-button" type="button">Share</button><button data-test-id="conversation-actions-menu-icon-button" type="button">more</button></div>',
	'<div data-testid="chat-split-layout"><div data-testid="chat-split-transcript-column"><div data-chat-container="">',
	'<div><div data-chat-scrollport=""><div data-testid="chat-header-clearance"></div>',
	'<article aria-label="Conversation"><h1>Conversation with Gemini</h1><div style="--x-maxWidth: 708px;">',
	'<section data-test-id="user-query"><div><div data-testid="user-prompt-bubble"><div data-testid="user-prompt-content"><p>test</p></div></div><div data-testid="user-turn-actions"><button data-testid="user-turn-edit-button" type="button">edit</button></div></div></section>',
	'<section data-test-id="model-response"><p>Reply text</p><pre><code>const x = 1;</code></pre><div data-testid="chat-response-action-bar"><div><button data-testid="response-thumbs-up-button" type="button">up</button><button data-testid="response-thumbs-down-button" type="button">down</button><button data-testid="response-regenerate-button" type="button">redo</button><button data-testid="response-copy-button" type="button"><span aria-hidden="true">content_copy</span></button><span><button data-testid="response-more-button" type="button">more</button></span></div></div></section>',
	'</div></article></div></div>',
	'<div data-chat-composer-dock="" data-composer-backing="gradient">',
	'<div style="--x-maxWidth: 660px;"><button data-testid="back-to-bottom-fab" type="button">down</button></div>',
	'<div style="--x-maxWidth: 660px;"><form><span aria-hidden="true">Ask Gemini</span><div data-test-id="prompt-input" role="textbox" contenteditable="true"></div><button aria-keyshortcuts="Control+Shift+D" type="button">mic</button></form></div>',
	'<p>Gemini is AI and can make mistakes.</p><div></div>',
	'</div></div></div></div></div></div></div></declared-route-island-page></div></div></bard-sidenav-content>',
	'</bard-sidenav-container></chat-app>'
].join('');
test('Gemini Island active chat keeps composer full width and hides disclaimer and backing gradient', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: ISLAND_ACTIVE_CHAT_HTML,
		headCss: ISLAND_ACTIVE_CHAT_CSS,
		postBootJs: [
			'const cs = (s, p) => { const el = document.querySelector(s); return p ? getComputedStyle(el, p) : getComputedStyle(el); };',
			'const compWrap = document.querySelector("[data-chat-composer-dock] > div:has([data-test-id=\\"prompt-input\\"])");',
			'document.getElementById("probe").textContent = JSON.stringify({',
			'  composerMaxW: getComputedStyle(compWrap).maxWidth,',
			'  composerW: Math.round(compWrap.getBoundingClientRect().width),',
			'  disclaimerDisplay: cs("[data-chat-composer-dock] > p").display,',
			'  dockBeforeBgImg: cs("[data-chat-composer-dock]", "::before").backgroundImage',
			'});'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, NEW_SCRIPT]
	});
	assert.strictEqual(m.composerMaxW, '100%');
	assert.strictEqual(m.composerW, 960);
	assert.strictEqual(m.disclaimerDisplay, 'none');
	assert.strictEqual(m.dockBeforeBgImg, 'none');
});
test('Gemini Island direct chat applies modular chat and chat-share themes without blank viewport pushdown', () => {
	const chatReqs = _resolveRequirePaths(CHAT_SCRIPT);
	const chatShareReqs = _resolveRequirePaths(CHAT_SHARE_SCRIPT);
	assert.ok(chatReqs.some(p => p.endsWith(path.join('theme', 'runtime.js'))));
	assert.ok(chatReqs.some(p => p.endsWith(path.join('theme', 'angular', 'chat.js'))));
	assert.ok(chatReqs.some(p => p.endsWith(path.join('theme', 'island', 'chat.js'))));
	assert.ok(chatShareReqs.some(p => p.endsWith(path.join('theme', 'runtime.js'))));
	assert.ok(chatShareReqs.some(p => p.endsWith(path.join('theme', 'angular', 'chat-share.js'))));
	assert.ok(chatShareReqs.some(p => p.endsWith(path.join('theme', 'island', 'chat-share.js'))));
	const m = evaluateRuntimeScenario({
		bodyHtml: ISLAND_ACTIVE_CHAT_HTML,
		headCss: ISLAND_ACTIVE_CHAT_CSS,
		postBootJs: [
			'setTimeout(() => {',
			'  const cs = s => getComputedStyle(document.querySelector(s));',
			'  const artRect = document.querySelector("article[aria-label=\\"Conversation\\"]").getBoundingClientRect();',
			'  document.getElementById("probe").textContent = JSON.stringify({',
			'    artHeight: Math.round(artRect.height),',
			'    artTop: Math.round(artRect.top),',
			'    bubbleRadius: cs("[data-testid=\\"user-prompt-bubble\\"]").borderRadius,',
			'    composerDisplay: cs("[data-chat-composer-dock]").display,',
			'    convMenuDisplay: cs("[data-test-id=\\"conversation-actions-menu-icon-button\\"]").display,',
			'    copyDisplay: cs("[data-testid=\\"response-copy-button\\"]").display,',
			'    copyIconFont: cs("[data-testid=\\"response-copy-button\\"] span[aria-hidden=\\"true\\"]").fontFamily,',
			'    htmlHeight: Math.round(document.documentElement.getBoundingClientRect().height),',
			'    moreDisplay: cs("[data-testid=\\"response-more-button\\"]").display,',
			'    preCodeWeight: cs("pre > code").fontWeight,',
			'    replyFont: cs("[data-test-id=\\"model-response\\"] p").fontFamily,',
			'    routeAbsPos: cs(".route-abs").position,',
			'    shareDisplay: cs("[data-test-id=\\"top-bar-share-button\\"]").display,',
			'    sidenavDisplay: cs("sidenav-island-host").display,',
			'    thumbsUpDisplay: cs("[data-testid=\\"response-thumbs-up-button\\"]").display,',
			'    turnActionsDisplay: cs("[data-testid=\\"user-turn-actions\\"]").display,',
			'    userQueryBg: cs("[data-test-id=\\"user-query\\"]").backgroundColor,',
			'    userQueryMaxW: cs("[data-test-id=\\"user-query\\"]").maxWidth',
			'  });',
			'}, 50);'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, CHAT_SCRIPT, CHAT_SHARE_SCRIPT]
	});
	assert.ok(m.artTop < 100, `Expected visible conversation near top (< 100px), got ${m.artTop}px`);
	assert.ok(m.artHeight > 0, `Expected non-zero conversation height, got ${m.artHeight}px`);
	assert.ok(m.htmlHeight > 0, `Expected non-zero html height (no collapsed absolute route wrapper), got ${m.htmlHeight}px`);
	assert.strictEqual(m.routeAbsPos, 'static');
	assert.strictEqual(m.preCodeWeight, '400');
	assert.strictEqual(m.sidenavDisplay, 'none');
	assert.strictEqual(m.composerDisplay, 'none');
	assert.strictEqual(m.shareDisplay, 'none');
	assert.strictEqual(m.convMenuDisplay, 'none');
	assert.strictEqual(m.turnActionsDisplay, 'none');
	assert.strictEqual(m.thumbsUpDisplay, 'none');
	assert.strictEqual(m.moreDisplay, 'none');
	assert.notStrictEqual(m.copyDisplay, 'none');
	assert.ok(m.copyIconFont.includes('Material Symbols'), `Expected icon font preserved, got ${m.copyIconFont}`);
	assert.ok(m.replyFont.includes('Segoe UI'), `Expected Segoe UI on reply, got ${m.replyFont}`);
	assert.strictEqual(m.userQueryBg, 'rgb(242, 242, 242)');
	assert.strictEqual(m.userQueryMaxW, '100%');
	assert.strictEqual(m.bubbleRadius, '0px');
});
test('Gemini Angular direct chat and share-viewer routes stay detected and functional', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: '<share-viewer><user-query><div class="user-query-bubble-with-background"><div class="query-text">Q</div></div></user-query><div class="markdown"><p>A</p></div></share-viewer>',
		headCss: 'user-query{background-color:#fff;}.markdown{font-family:sans-serif;}',
		postBootJs: [
			'const injected = [...document.querySelectorAll("style[data-vm-injected]")].map(s => s.textContent).join("\\n");',
			'document.getElementById("probe").textContent = JSON.stringify({',
			'  hasAngularCommon: injected.includes(".lm-glow"),',
			'  hasAngularShare: injected.includes(".user-query-bubble-with-background"),',
			'  hasIslandCss: injected.includes("[data-masked-glow-tint]"),',
			'  userQueryBg: getComputedStyle(document.querySelector("user-query")).backgroundColor',
			'});'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, CHAT_SHARE_SCRIPT]
	});
	assert.strictEqual(m.hasAngularCommon, true);
	assert.strictEqual(m.hasAngularShare, true);
	assert.strictEqual(m.hasIslandCss, false);
	assert.strictEqual(m.userQueryBg, 'rgb(242, 242, 242)');
});
// 2026-12-24 "Remove side margins on Gemini response text across Angular and Island themes": https://github.com/dmitrii-fediuk/vm/issues/146
test('Gemini Angular removes 708px side margins across md-content and turn blocks while preserving list indent', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: [
			'<chat-window><chat-window-content class="enable-luminous-content-width-update enable-extended-and-xl-grid enable-compact-tables">',
			'<infinite-scroller class="chat-history"><div class="conversation-container">',
			'<user-query><div class="query-text">prompt</div></user-query>',
			'<model-response><response-container><div class="response-container">',
			'<div class="response-container-header">hdr</div>',
			'<div class="response-container-content"><thinking-overlay></thinking-overlay><div class="model-response-label-announcer"></div>',
			'<div class="markdown markdown-main-panel md-content">',
			'<p id="reply-p">Answer text</p>',
			'<ul id="reply-ul"><li>Item</li></ul>',
			'<div id="code-wrap" class="md-has-block-component"><code-block><pre><code>x</code></pre></code-block></div>',
			'<div id="tbl-wrap" class="horizontal-scroll-wrapper"><table><tr><td>Cell</td></tr></table></div>',
			'</div><div class="response-footer">rf</div></div>',
			'<div class="response-container-footer"><message-actions>actions</message-actions></div>',
			'</div></response-container></model-response>',
			'<model-response-disclaimers>disc</model-response-disclaimers>',
			'</div></infinite-scroller></chat-window-content></chat-window>'
		].join(''),
		headCss: [
			'html,body{margin:0;padding:0;width:960px;}',
			'chat-window,infinite-scroller,.conversation-container,model-response,response-container,.response-container,.response-container-content,.md-content{display:block;width:960px;box-sizing:border-box;}',
			'.enable-extended-and-xl-grid .chat-history{padding-inline-start:12px;}',
			'.enable-extended-and-xl-grid .conversation-container user-query,.enable-extended-and-xl-grid .response-container-header,.enable-extended-and-xl-grid .response-container-footer,.enable-extended-and-xl-grid .response-footer,.enable-extended-and-xl-grid thinking-overlay,.enable-extended-and-xl-grid .model-response-label-announcer,.enable-extended-and-xl-grid model-response-disclaimers{display:block;max-width:708px;width:100%;margin-inline:auto;}',
			'.enable-extended-and-xl-grid message-actions{display:block;margin-inline-start:-6px;}',
			'ul{padding-inline-start:24px;}',
			'@scope (.md-content) to (.no-md > *){',
			'  .enable-extended-and-xl-grid :where(:scope) > :not(#_){max-width:708px;margin-inline:auto;}',
			'  .enable-extended-and-xl-grid :where(:scope) > .md-has-block-component:not(#_):has(code-block){max-width:740px;}',
			'  .enable-extended-and-xl-grid.enable-compact-tables :where(:scope) > .horizontal-scroll-wrapper:not(#_):has(> table){padding-inline:100px;}',
			'}'
		].join(''),
		postBootJs: [
			'const cs = s => getComputedStyle(document.querySelector(s));',
			'const rect = s => { const r = document.querySelector(s).getBoundingClientRect(); return {l: Math.round(r.left), w: Math.round(r.width)}; };',
			'document.getElementById("probe").textContent = JSON.stringify({',
			'  actionsMl: cs("message-actions").marginLeft,',
			'  codeRect: rect("#code-wrap"),',
			'  footerW: rect(".response-container-footer").w,',
			'  headerW: rect(".response-container-header").w,',
			'  pMaxW: cs("#reply-p").maxWidth,',
			'  pMl: cs("#reply-p").marginLeft,',
			'  pRect: rect("#reply-p"),',
			'  scrollerPl: cs("infinite-scroller").paddingLeft,',
			'  tblPl: cs("#tbl-wrap").paddingLeft,',
			'  tblPr: cs("#tbl-wrap").paddingRight,',
			'  ulMl: cs("#reply-ul").marginLeft,',
			'  ulPl: cs("#reply-ul").paddingLeft,',
			'  uqMl: cs("user-query").marginLeft,',
			'  uqW: rect("user-query").w',
			'});'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT]
	});
	assert.strictEqual(m.scrollerPl, '0px');
	assert.strictEqual(m.pMaxW, '100%');
	assert.strictEqual(m.pMl, '0px');
	assert.strictEqual(m.pRect.l, 0);
	assert.strictEqual(m.pRect.w, 960);
	assert.strictEqual(m.codeRect.l, 0);
	assert.strictEqual(m.codeRect.w, 960);
	assert.strictEqual(m.tblPl, '0px');
	assert.strictEqual(m.tblPr, '0px');
	assert.strictEqual(m.ulMl, '0px');
	assert.strictEqual(m.ulPl, '24px');
	assert.strictEqual(m.uqMl, '0px');
	assert.strictEqual(m.uqW, 960);
	assert.strictEqual(m.headerW, 960);
	assert.strictEqual(m.footerW, 960);
	assert.strictEqual(m.actionsMl, '0px');
});
test('Gemini Island active chat removes 708px column cap and 24px article side padding', () => {
	const m = evaluateRuntimeScenario({
		bodyHtml: ISLAND_ACTIVE_CHAT_HTML,
		headCss: ISLAND_ACTIVE_CHAT_CSS,
		postBootJs: [
			'const cs = s => getComputedStyle(document.querySelector(s));',
			'const rect = s => { const r = document.querySelector(s).getBoundingClientRect(); return {l: Math.round(r.left), w: Math.round(r.width)}; };',
			'const artRect = rect("article[aria-label=\\"Conversation\\"]");',
			'const pRect = rect("[data-test-id=\\"model-response\\"] p");',
			'document.getElementById("probe").textContent = JSON.stringify({',
			'  actionBarMl: cs("[data-testid=\\"chat-response-action-bar\\"]").marginLeft,',
			'  artPl: cs("article[aria-label=\\"Conversation\\"]").paddingLeft,',
			'  artPr: cs("article[aria-label=\\"Conversation\\"]").paddingRight,',
			'  artRect,',
			'  convWrapMl: cs("article[aria-label=\\"Conversation\\"] > div").marginLeft,',
			'  convWrapW: rect("article[aria-label=\\"Conversation\\"] > div").w,',
			'  mrMl: cs("[data-test-id=\\"model-response\\"]").marginLeft,',
			'  mrPl: cs("[data-test-id=\\"model-response\\"]").paddingLeft,',
			'  pRect,',
			'  uqW: rect("[data-test-id=\\"user-query\\"]").w',
			'});'
		].join('\n'),
		scriptPaths: [COMMON_SCRIPT, NEW_SCRIPT]
	});
	assert.strictEqual(m.artPl, '0px');
	assert.strictEqual(m.artPr, '0px');
	assert.strictEqual(m.convWrapMl, '0px');
	assert.strictEqual(m.convWrapW, 960);
	assert.strictEqual(m.mrMl, '0px');
	assert.strictEqual(m.mrPl, '0px');
	assert.strictEqual(m.actionBarMl, '0px');
	assert.strictEqual(m.uqW, 960);
	assert.strictEqual(m.pRect.l, m.artRect.l);
	assert.strictEqual(m.pRect.w, 960);
});
// 2026-12-24 "Remove meta-project .gitignore and resolve V2 scratch directory in Gemini tests": https://github.com/dmitrii-fediuk/vm/issues/145
test('Headless probe reuses enclosing workspace scratch directory without creating nested agent dir in code repo', () => {
	const nestedAgentDir = path.join(REPO_ROOT, '\ua616');
	fs.rmSync(nestedAgentDir, {force: true, recursive: true});
	evaluateGeminiStyles('chat');
	assert.strictEqual(fs.existsSync(nestedAgentDir), false, `Probe must not create ${nestedAgentDir} inside code repository`);
});