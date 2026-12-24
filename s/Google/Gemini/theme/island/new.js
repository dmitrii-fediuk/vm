// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
(() => {
	const ZERO_STATE = `[data-test-id='chat-container'][data-zero-state='true']`;
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../new.js')}
	 */
	const buildIslandNewRules = () => [
		[
			`${ZERO_STATE} [data-chat-scrollport]`
			,`${ZERO_STATE} [data-test-id='temp-chat-button']`
			,`${ZERO_STATE} [data-zero-state-below-composer]`
			,`${ZERO_STATE} [data-zero-state-slot='promo-floating']`
		].join(',') + '{display: none !important;}',
		`${ZERO_STATE} [data-chat-composer-dock] {margin: 0 !important;}`,
		`${ZERO_STATE} [data-chat-composer-dock] + div {flex: 0 0 auto !important;}`
	];
	globalThis.dfGeminiTheme.registerTheme('new', 'island', buildIslandNewRules);
})();