// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
(() => {
	const CONVERSATION_SELECTOR = `article[aria-label='Conversation']`;
	/**
	 * @used-by {@link _mountIslandChat}
	 * @used-by {@link createIslandChatStrategy}
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat.js')}
	 */
	const buildIslandChatRules = () => [
		[
			`${CONVERSATION_SELECTOR} > h1`
			,`[data-chat-composer-dock]`
			,`[data-test-id='conversation-actions-menu-icon-button']`
			,`[data-test-id='side-nav-menu-button']`
			,`[data-test-id='side-nav']`
			,`[data-test-id='top-bar-share-button']`
			,`[data-testid='chat-header-clearance']`
			,`[data-testid='chat-mobile-header']`
			,`[data-testid='chat-response-action-bar'] > div > :not([data-testid='response-copy-button'])`
			,`[data-testid='chat-response-action-bar'] button:not([data-testid='response-copy-button'])`
			,`[data-testid='user-turn-actions']`
			,`bard-sidenav`
			,`mat-sidenav`
			,`side-nav-menu-button`
			,`sidenav-island-host`
		].join(',') + '{display: none !important;}',
		[
			`[data-test-id='model-response']`
			,`[data-test-id='user-query']`
			,`bard-sidenav-container`
			,`bard-sidenav-content`
		].join(',') + '{display: block !important;}',
		[
			`bard-sidenav-content`
		].join(',') + '{position: initial !important;}',
		[
			`[data-test-id='model-response']`
			,`[data-test-id='user-query']`
			,`[data-testid='user-prompt-bubble']`
			,`pre`
		].join(',') + '{margin: 0 !important; padding: 0 !important;}',
		[
			`[data-testid='user-prompt-bubble']`
			,`pre`
		].join(',') + '{border-radius: 0 !important;}',
		[
			`${CONVERSATION_SELECTOR} > div`
			,`[data-test-id='model-response']`
			,`[data-test-id='user-query']`
			,`[data-test-id='user-query'] > div`
			,`[data-testid='user-prompt-bubble']`
		].join(',') + '{' +
			['max-width', 'min-width', 'width'].map(k => `${k}: 100% !important;`).join(' ') +
		'}'
	];
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat.js')}
	 */
	const createIslandChatStrategy = () => ({
		mount: ctx => _mountIslandChat(ctx)
	});
	/**
	 * @private
	 * @used-by {@link createIslandChatStrategy}
	 */
	const _mountIslandChat = ({doc, mountRules}) => {
		let mounted = false;
		let observer = null;
		const tryMount = () => {
			if (!mounted && doc.querySelector(CONVERSATION_SELECTOR)) {
				mounted = true;
				observer?.disconnect();
				if (!doc.querySelector('deep-research-immersive-panel')) {
					mountRules(buildIslandChatRules());
				}
			}
		};
		tryMount();
		if (!mounted && doc.documentElement && 'function' === typeof globalThis.MutationObserver) {
			observer = new globalThis.MutationObserver(tryMount);
			observer.observe(doc.documentElement, {childList: true, subtree: true});
		}
		return () => {
			mounted = true;
			observer?.disconnect();
		};
	};
	globalThis.dfGeminiTheme.registerTheme('chat', 'island', createIslandChatStrategy);
})();