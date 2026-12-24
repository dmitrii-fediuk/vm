// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2024-10-23 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
(() => {
	/**
	 * @used-by {@link createAngularChatStrategy}
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat.js')}
	 */
	const buildAngularChatRules = () => [
		[
			'.avatar-gutter'
			,'.boqOnegoogleliteOgbOneGoogleBar'
			,'.buttons-container-v2:before'
			,'.cdk-visually-hidden'
			,'.desktop-ogb-buffer'
			,'.query-content > :has(> button[aria-label="Edit"])'
			,'.query-text ~ button[aria-label="Expand"]' // 2025-08-05
			,'.response-container-header'
			,'.side-nav-menu-button > button[data-test-id="side-nav-menu-button"]'
			,'bard-mode-switcher' // 2025-08-05
			,'bard-sidenav'
			,'hallucination-disclaimer'
			,'input-container' // 2025-08-05
			,'input-container:before'
			,'mat-sidenav'
			,'message-actions .buttons-container-v2 > :not(' +
				':has(> [data-test-id=share-and-export-menu-button])' + // 2025-04-20
				',copy-button' + // 2025-08-05
			')'
			,'model-thoughts'
			,'side-nav-menu-button' // 2025-12-21
			,'top-bar-actions'
		].join(',') + '{display: none !important;}',
		[
			'.horizontal-container'
			,'.query-content'
			,'.side-nav-menu-button'
			,'message-actions > mat-menu'
			,'user-query-content'
		].join(',') + '{display: block !important;}',
		[
			'.content-container' // 2025-08-05
			,'.main-content' // 2025-08-05
			,'.side-nav-menu-button'
			,'bard-sidenav-content'
		].join(',') + '{position: initial !important;}',
		[
			'.code-block'
			,'.model-thoughts'
			,'.response-container-footer'
			,'.side-nav-menu-button'
			,'.user-query-container'
			,'bard-mode-switcher'
		].join(',') + '{margin: 0 !important;}',
		[
			'.actions-container-v2'
			,'.code-block > .header-formatted'
			,'.query-content'
			,'.response-container'
			,'.user-query-bubble-with-background'
			,'.user-query-container'
			,'[data-test-id="thoughts-header-button"]'
			,'bard-mode-switcher .current-mode-title'
			,'code'
			,'infinite-scroller'
			,'user-query'
		].join(',') + '{padding: 0 !important;}',
		[
			'.code-block'
			,'.code-block > *'
			,'.user-query-bubble-with-background'
		].join(',') + '{border-radius: 0 !important;}',
		[
			'.conversation-container'
			,'.user-query-bubble-with-background'
			,'input-container'
			,'user-query' // 2025-08-05
		].join(',') + '{' +
			['max-width', 'width', 'min-width'].map(k => `${k}: 100% !important;`).join(' ') +
		'}',
		[
			'.bard-mode-menu-button'
			,'.side-nav-menu-button'
		].join(',') + '{' +
			['height', 'max-height', 'min-height'].map(k => `${k}: initial !important;`).join(' ') +
		'}',
		'.bard-mode-menu-button{font-weight: bold !important;}',
		'.mat-mdc-button{font-size: 100% !important;}'
	];
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat.js')}
	 */
	const createAngularChatStrategy = () => ({
		mount: ({doc, mountRules}) => {
			let disposed = false;
			let observer = null;
			let timer = null;
			const target = 'mat-progress-bar';
			_waitForAddition(doc, target, o => {
				observer = o;
			}).then(() => {
				if (!disposed) {
					_waitForRemoval(doc, target, o => {
						observer = o;
					}).then(() => {
						if (!disposed) {
							timer = setTimeout(() => {
								if (!disposed && !doc.querySelector('deep-research-immersive-panel')) {
									mountRules(buildAngularChatRules());
								}
							}, 200);
						}
					});
				}
			});
			return () => {
				disposed = true;
				observer?.disconnect();
				if (null !== timer) {
					clearTimeout(timer);
				}
			};
		}
	});
	/**
	 * @private
	 * @used-by {@link createAngularChatStrategy}
	 */
	const _waitForAddition = (doc, selector, onObserver) => new Promise(resolve => {
		if (doc.querySelector(selector)) {
			resolve();
		}
		else if (doc.body && 'function' === typeof globalThis.MutationObserver) {
			const observer = new globalThis.MutationObserver(mm => {
				mm.forEach(m => {
					m.addedNodes.forEach(n => {
						if (Node.ELEMENT_NODE === n.nodeType && n.matches(selector)) {
							observer.disconnect();
							resolve();
						}
					});
				});
			});
			onObserver(observer);
			observer.observe(doc.body, {childList: true, subtree: true});
		}
	});
	/**
	 * @private
	 * @used-by {@link createAngularChatStrategy}
	 */
	const _waitForRemoval = (doc, selector, onObserver) => new Promise(resolve => {
		if (!doc.querySelector(selector)) {
			resolve();
		}
		else if (doc.body && 'function' === typeof globalThis.MutationObserver) {
			const observer = new globalThis.MutationObserver(mm => {
				mm.forEach(m => {
					m.removedNodes.forEach(n => {
						if (n.matches && n.matches(selector)) {
							observer.disconnect();
							resolve();
						}
					});
				});
			});
			onObserver(observer);
			observer.observe(doc.body, {childList: true, subtree: true});
		}
	});
	globalThis.dfGeminiTheme.registerTheme('chat', 'angular', createAngularChatStrategy);
})();