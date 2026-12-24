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
		// 2026-12-24 "Remove side margins on Gemini response text across Angular and Island themes": https://github.com/dmitrii-fediuk/vm/issues/146
		`infinite-scroller {padding-inline: 0 !important;}`,
		[
			`.bot-name`
			,`.chat-gems-deprecation-banner`
			,`.conversation-container`
			,`.imported-chat-label`
			,`.model-response-label-announcer`
			,`.remy-scheduled-task-confirmation-card-container`
			,`.response-container-content > user-notice`
			,`.response-container-footer`
			,`.response-container-header`
			,`.response-footer`
			,`.top-jit-elicitations-slot`
			,`.turn-navigation-skeleton-inner`
			,`model-response-disclaimers`
			,`thinking-overlay`
			,`user-query`
		].join(',') + '{' +
			['max-width', 'min-width', 'width'].map(k => `${k}: 100% !important;`).join(' ') +
			' margin-inline: 0 !important;' +
		'}',
		`.md-content > :not(#A) {margin-inline: 0 !important; max-width: 100% !important; padding-inline-end: 0 !important;}`,
		`.md-content > :not(blockquote, dl, ol, ul, #A) {padding-inline-start: 0 !important;}`,
		`.md-content > .horizontal-scroll-wrapper:has(> table) {padding-inline: 0 !important;}`,
		`message-actions {margin-inline-start: 0 !important;}`,
		`.ql-editor.ql-blank:before {content: '' !important;}`,
		// 2026-12-24 "Remove side margins on Gemini response text across Angular and Island themes": https://github.com/dmitrii-fediuk/vm/issues/146
		`:root, .enable-luminous-content-width-update, .light-theme, .theme-host {${Object.entries({
			'--bard-chat-window-content-width-default': '100%'
			,'--bard-color-surface-dim-tmp': 'white'
			,'--bard-color-synthetic--chat-window-surface': 'white'
			,'--lumi-sys-color--surface': 'white'
			,'--lumi-sys-color--surface-background': 'white'
		}).map(([k, v]) => `${k}: ${v} !important;`).join(' ')}}`
	];
	globalThis.dfGeminiTheme.registerTheme('common', 'angular', buildAngularCommonRules);
})();