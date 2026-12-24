// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
(() => {
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../common.js')}
	 */
	const buildAngularCommonRules = () => [
		[
			`.bard-logo-container`
			,`.buttons-container.referral` // 2025-05-17
			// 2026-11-29 "Remove colored Gemini background glow and enforce white background in Chat and Task modes": https://github.com/dmitrii-fediuk/vm/issues/142
			,`.input-gradient-overlay::after`
			,`.lm-glow`
			,`[data-placeholder='Ask Gemini']::after`
			,`[data-placeholder='Ask Gemini']::before`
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
		].join(',') + '{display: none !important;}',
		['input-container'].join(',') + '{padding: 0 !important;}',
		[`chat-window::before`].join(',') + '{background: unset !important;}',
		[
			`.autosuggest-scrim`
			,`.mat-sidenav-container`
			,`bard-sidenav`
		].join(',') + '{background-color: white !important;}',
		['.input-area-container'].join(',') + '{' +
			['max-width', 'min-width', 'width'].map(k => `${k}: 100% !important;`).join(' ') +
		'}',
		`.ql-editor.ql-blank:before {content: '' !important;}`,
		`:root, .light-theme, .theme-host {${Object.entries({
			'--bard-color-surface-dim-tmp': 'white'
			,'--bard-color-synthetic--chat-window-surface': 'white'
			,'--lumi-sys-color--surface': 'white'
			,'--lumi-sys-color--surface-background': 'white'
		}).map(([k, v]) => `${k}: ${v} !important;`).join(' ')}}`
	];
	globalThis.dfGeminiTheme.registerTheme('common', 'angular', buildAngularCommonRules);
})();