// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
(() => {
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../common.js')}
	 */
	const buildIslandCommonRules = () => [
		[
			// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
			`[data-chat-composer-dock] > p`
			,`[data-chat-composer-dock] button[aria-keyshortcuts='Control+Shift+D']`
			,`[data-chat-composer-dock] span[aria-hidden='true']:has(+ [data-test-id='prompt-input'])`
			,`[data-masked-glow-layer]`
			,`[data-masked-glow-tint]`
			,`[data-test-id='bard-upsell-menu-button']`
			,`[data-test-id='desktop-get-app-button']`
			,`[data-test-id='g1-dynamic-advanced-upsell-button']`
			,`[data-test-id='get-app-button']`
			,`[data-zero-state-takeover-background-stage]`
		].join(',') + '{display: none !important;}',
		[
			`.mat-sidenav-container`
			,`[data-chat-island-root]`
			,`[data-sidenav-island-root]`
			,`[data-test-id='chat-container']`
			,`[data-test-id='side-nav']`
			,`bard-sidenav`
			,`declared-route-island-page`
			,`sidenav-island-host`
		].join(',') + '{background-color: white !important;}',
		// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
		`[data-chat-composer-dock]::before {background: unset !important;}`,
		`[data-chat-composer-dock] {padding: 0 !important;}`,
		`[data-chat-composer-dock] > div:has([data-test-id='prompt-input']) {${['max-width', 'min-width', 'width'].map(k => `${k}: 100% !important;`).join(' ')}}`,
		// 2026-12-24 "Remove side margins on Gemini response text across Angular and Island themes": https://github.com/dmitrii-fediuk/vm/issues/146
		`article[aria-label='Conversation'] {padding-inline: 0 !important;}`,
		`article[aria-label='Conversation'] > div {${['max-width', 'min-width', 'width'].map(k => `${k}: 100% !important;`).join(' ')} margin-inline: 0 !important;}`,
		`[data-test-id='model-response'] {margin-inline: 0 !important; padding-inline: 0 !important;}`,
		`[data-testid='chat-response-action-bar'] {margin-inline: 0 !important;}`
	];
	globalThis.dfGeminiTheme.registerTheme('common', 'island', buildIslandCommonRules);
})();