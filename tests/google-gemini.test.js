// 2026-11-29 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const COMMON_SCRIPT = path.resolve(__dirname, '..', 's', 'Google', 'Gemini', 'common.js');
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
/**
 * @used-by {@link evaluateGeminiStyles}
 * @used-by {@link import('./google-gemini.test.js')}
 */
const collectCommonStyles = () => {
	const styles = [];
	const prev = globalThis.GM_addStyle;
	globalThis.GM_addStyle = css => {
		styles.push(String(css));
	};
	try {
		delete require.cache[COMMON_SCRIPT];
		require(COMMON_SCRIPT);
	}
	finally {
		if ('undefined' === typeof prev) {
			delete globalThis.GM_addStyle;
		}
		else {
			globalThis.GM_addStyle = prev;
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
	const dataUrl = `data:text/html;base64,${Buffer.from(html, 'utf8').toString('base64')}`;
	const exe = resolveHeadlessShell();
	const dom = execFileSync(exe, ['--disable-gpu', '--no-sandbox', '--dump-dom', dataUrl], {
		encoding: 'utf8',
		maxBuffer: 4 * 1024 * 1024,
		timeout: 30000
	});
	const match = dom.match(/<pre id="probe">([\s\S]*?)<\/pre>/);
	assert.ok(match, 'Chromium dump-dom must emit the #probe JSON payload');
	return JSON.parse(match[1]);
};
/**
 * @used-by {@link evaluateGeminiStyles}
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
