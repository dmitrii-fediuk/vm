// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2025-08-05 "Improve `gemini.google.com`": https://github.com/dmitrii-fediuk/vm/issues/60
// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
(() => {
	/**
	 * @used-by {@link createAngularChatShareStrategy}
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat-share.js')}
	 */
	const buildAngularChatShareRules = () => [
		[
			'.adv-upsell' // 2026-03-14
			,'.footer' // 2025-12-21
		].join(',') + '{display: none !important;}',
		[
			'.container' // 2025-12-21
			,'structured-content-container' // 2025-12-21
		].join(',') + '{padding: 0 !important;}',
		'structured-content-container{' +
			['max-width', 'width', 'min-width'].map(k => `${k}: 100% !important;`).join(' ') +
		'}',
		[
			'.current-mode-title:not(#A)'
			,'.gds-title-s:not(#A)'
			,'.markdown:not(#A)'
			,'.markdown:not(#A) :not(code, mat-icon)' // 2025-11-04
			,'.mat-mdc-button:not(#A)'
			,'.query-text:not(#A)'
			,'body:not(#A)'
			,'code-block:not(#A)'
			,'pre:not(#A)'
		].join(',') + '{' +
			Object.entries({
				'color': 'black'
				,'font-family': 'Segoe UI'
			}).map(([k, v]) => `${k}: ${v} !important;`).join(' ') +
		'}',
		[
			'.code-block > *'
			,'code.code-container'
			,'code-block'
		].join(',') + '{background-color: rgb(249, 249, 249) !important;}',
		'.query-text{font-size: 100% !important;}',
		['.markdown:not(#A)', '.ql-editor:not(#A)'].join(',') + '{font-size: 110% !important;}',
		'user-query{background-color: #f2f2f2 !important;}',
		[
			'.markdown :is(ol, p, ul)'
			,'p.query-text-line:not(:has(> br))'
		].join(',') + '{margin: 0.25rem 0 !important;}',
		'.markdown li{margin: 0.15rem 0 !important;}',
		'.user-query-bubble-with-background {background-color: rgba(232, 232, 232, 0.5) !important;}',
		'.query-text:not(#A) {line-height: 1.2 !important;}',
		'.markdown:not(#A) {line-height: 1.4 !important;}',
		'p.query-text-line br {display: block !important; content: ""; height: 1px !important;}',
		'.query-text.collapsed{' +
			Object.entries({
				'-webkit-line-clamp': 'none'
				,'display': 'block'
				,'line-clamp': 'none'
				,'overflow': 'initial'
				,'text-overflow': 'initial'
			}).map(([k, v]) => `${k}: ${v} !important;`).join(' ') +
		'}',
		[
			`#chat-history` // 2025-04-20
			,`.chat-container` // 2025-08-05
			,`.content-container` // 2025-08-05
			,`.content-wrapper` // 2025-08-05
			,`bard-sidenav-container` // 2025-03-28
			,`chat-app` // 2025-03-28
			,`chat-window` // 2025-08-05
			,`infinite-scroller` // 2025-04-20
		].join(',') + `{${Object.entries({
			'display': 'block'
			,'height': 'auto'
			,'overflow': 'unset'
		}).map(v => `${v[0]}: ${v[1]} !important;`).join(' ')}}`,
		[
			`.main-content` // 2025-08-05
			,`html` // 2025-03-28
		].join(',') + `{${Object.entries({
			'display': 'block'
			,'overflow': 'unset'
		}).map(v => `${v[0]}: ${v[1]} !important;`).join(' ')}}`,
		`bard-sidenav-content{overflow: unset !important;}`
	];
	/**
	 * @used-by {@link import('./runtime.js')}
	 * @used-by {@link import('../chat-share.js')}
	 */
	const createAngularChatShareStrategy = () => ({
		mount: ({doc}) => _observeConversationMinHeight(doc),
		rules: buildAngularChatShareRules()
	});
	/**
	 * @private
	 * @used-by {@link createAngularChatShareStrategy}
	 */
	const _observeConversationMinHeight = doc => {
		let observer = null;
		const bind = () => {
			const c = doc.querySelector('.conversation-container');
			if (c && 'function' === typeof globalThis.MutationObserver) {
				observer = new globalThis.MutationObserver(mm => {
					mm.forEach(m => {
						if ('attributes' === m.type && 'style' === m.attributeName) {
							c.style.removeProperty('min-height');
						}
					});
				});
				observer.observe(c, {attributes: true, attributeFilter: ['style']});
			}
			return !!c;
		};
		let intervalId = null;
		if (!bind()) {
			intervalId = setInterval(() => {
				if (bind()) {
					clearInterval(intervalId);
					intervalId = null;
				}
			}, 50);
		}
		return () => {
			observer?.disconnect();
			if (null !== intervalId) {
				clearInterval(intervalId);
			}
		};
	};
	globalThis.dfGeminiTheme.registerTheme('chat-share', 'angular', createAngularChatShareStrategy);
})();