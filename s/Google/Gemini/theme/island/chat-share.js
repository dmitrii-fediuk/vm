// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
(() => {
	const CONVERSATION_SELECTOR = `article[aria-label='Conversation']`;
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat-share.js')}
	 */
	const buildIslandChatShareRules = () => [
		[
			`${CONVERSATION_SELECTOR}:not(#A)`
			,`${CONVERSATION_SELECTOR}:not(#A) :not(code, pre, [aria-hidden='true'])`
			,`body:not(#A)`
			,`pre:not(#A)`
		].join(',') + '{color: black !important; font-family: Segoe UI !important;}',
		`pre, pre > code:not(#A) {background-color: rgb(249, 249, 249) !important; font-weight: normal !important;}`,
		`[data-testid='user-prompt-content'] {font-size: 100% !important; line-height: 1.2 !important;}`,
		`[data-test-id='model-response'] {font-size: 110% !important; line-height: 1.4 !important;}`,
		`[data-test-id='user-query'] {background-color: #f2f2f2 !important;}`,
		`[data-testid='user-prompt-bubble'] {background-color: rgba(232, 232, 232, 0.5) !important;}`,
		`[data-test-id='model-response'] :is(ol, p, ul), [data-testid='user-prompt-content'] p:not(:has(> br)) {margin: 0.25rem 0 !important;}`,
		`[data-test-id='model-response'] li {margin: 0.15rem 0 !important;}`,
		`[data-testid='user-prompt-content'] p br {display: block !important; content: ""; height: 1px !important;}`,
		[
			`[data-chat-container]`
			,`[data-chat-container] > div:has([data-chat-scrollport])`
			,`[data-chat-island-root]`
			,`[data-chat-island-root] > [data-root-style]`
			,`[data-chat-scrollport]`
			,`[data-test-id='chat-container']`
			,`[data-testid='chat-split-layout']`
			,`[data-testid='chat-split-transcript-column']`
			,`bard-sidenav-container`
			,`bard-sidenav-content`
			,`bard-sidenav-content div:has(declared-route-island-page)`
			,`chat-app`
			,`declared-route-island-page`
			,`html`
		].join(',') + '{height: auto !important; min-height: auto !important; overflow: unset !important;}',
		`[data-chat-container] > div:has([data-chat-scrollport]), bard-sidenav-content div:has(> declared-route-island-page) {position: static !important;}`,
		`chat-app, html {display: block !important;}`
	];
	globalThis.dfGeminiTheme.registerTheme('chat-share', 'island', buildIslandChatShareRules);
})();