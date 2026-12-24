// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
(() => {
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../new.js')}
	 */
	const buildAngularNewRules = () => [
		[
			`.announcement-banner-container` // 2025-08-30
			,`.contextual-actions-container` // 2025-08-15
			,`[data-test-id='temp-chat-button-container']` // 2026-07-17
			,`auto-suggest` // 2025-08-15
			,`chat-app-banners` // 2025-08-30
			// 2025-08-02
			// Hiding `chat-window-content` is a mistake
			// because it prevents us from knowing when Gemini has finished thinking.
			,`.zero-state-container` // 2025-08-02
		].join(',') + '{display: none !important;}',
		['.input-area-container'].join(',') + '{position: initial !important;}',
		[`input-container`].join(',') + '{margin: 0 !important;}',
		[`.input-area-container`].join(',') + '{transform: unset !important;}',
		[`.conversation-container`].join(',') + '{' +
			['max-width', 'width', 'min-width'].map(k => `${k}: 100% !important;`).join(' ') +
		'}',
		`infinite-scroller {padding-bottom: 0 !important; padding-left: 0 !important; padding-right: 0 !important;}`
	];
	globalThis.dfGeminiTheme.registerTheme('new', 'angular', buildAngularNewRules);
})();