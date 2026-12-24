// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
(() => {
	// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
	const ANGULAR_SELECTOR = 'chat-window, share-viewer';
	const ISLAND_SELECTOR = 'declared-route-island-page, [data-chat-island-root]';
	const RECHECK_DELAY_MS = 150;
	/**
	 * @used-by {@link createThemeRuntime}
	 * @used-by {@link import('../chat-share.js')}
	 * @used-by {@link import('../chat.js')}
	 * @used-by {@link import('../common.js')}
	 * @used-by {@link import('../new.js')}
	 */
	const createThemeRuntime = () => {
		const registry = new Map();
		/**
		 * @used-by {@link createThemeRuntime}
		 * @used-by {@link import('../chat-share.js')}
		 * @used-by {@link import('../chat.js')}
		 * @used-by {@link import('../common.js')}
		 * @used-by {@link import('../new.js')}
		 */
		const bootTheme = (scope, options = {}) => {
			const addStyle = options.addStyle || globalThis.GM_addStyle;
			const doc = options.document || globalThis.document;
			const sharedRules = Array.isArray(options.sharedRules) ? options.sharedRules : [];
			const sharedStyles = sharedRules.map(css => addStyle(css));
			const state = {activeTheme: null, styles: [], teardown: null, timer: null};
			const sync = () => _applyTheme(scope, doc, addStyle, state);
			sync();
			const observer = _observeTheme(doc, state, sync);
			return {
				dispose: () => {
					observer?.disconnect();
					if (null !== state.timer) {
						clearTimeout(state.timer);
						state.timer = null;
					}
					_clearTheme(state);
					_clearStyles(sharedStyles);
				},
				getActiveTheme: () => state.activeTheme,
				sync
			};
		};
		/**
		 * @used-by {@link _applyTheme}
		 * @used-by {@link createThemeRuntime}
		 */
		const detectTheme = doc => {
			let r = null;
			if (doc?.querySelector) {
				if (doc.querySelector(ISLAND_SELECTOR)) {
					r = 'island';
				}
				else if (doc.querySelector(ANGULAR_SELECTOR)) {
					r = 'angular';
				}
			}
			return r;
		};
		// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
		/**
		 * @used-by {@link createThemeRuntime}
		 */
		const getThemeRules = (scope, theme) => _resolveStrategy(scope, theme).rules;
		/**
		 * @used-by {@link createThemeRuntime}
		 * @used-by {@link import('./angular/chat-share.js')}
		 * @used-by {@link import('./angular/chat.js')}
		 * @used-by {@link import('./angular/common.js')}
		 * @used-by {@link import('./angular/new.js')}
		 * @used-by {@link import('./island/chat-share.js')}
		 * @used-by {@link import('./island/chat.js')}
		 * @used-by {@link import('./island/common.js')}
		 * @used-by {@link import('./island/new.js')}
		 */
		const registerTheme = (scope, theme, strategy) => {
			if (!registry.has(scope)) {
				registry.set(scope, new Map());
			}
			registry.get(scope).set(theme, strategy);
		};
		// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
		/**
		 * @private
		 * @used-by {@link bootTheme}
		 */
		const _applyTheme = (scope, doc, addStyle, state) => {
			const nextTheme = detectTheme(doc);
			if (nextTheme !== state.activeTheme) {
				_clearTheme(state);
				state.activeTheme = nextTheme;
				if (null !== nextTheme) {
					const strategy = _resolveStrategy(scope, nextTheme);
					const mountRules = rules => {
						const added = (Array.isArray(rules) ? rules : []).map(css => addStyle(css));
						state.styles.push(...added);
						return added;
					};
					mountRules(strategy.rules);
					if ('function' === typeof strategy.mount) {
						const teardown = strategy.mount({addStyle, doc, mountRules});
						state.teardown = 'function' === typeof teardown ? teardown : null;
					}
				}
			}
			return state.activeTheme;
		};
		/**
		 * @private
		 * @used-by {@link _clearTheme}
		 * @used-by {@link bootTheme}
		 */
		const _clearStyles = styles => {
			for (const el of styles) {
				if ('function' === typeof el?.remove) {
					el.remove();
				}
			}
		};
		// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
		/**
		 * @private
		 * @used-by {@link _applyTheme}
		 * @used-by {@link bootTheme}
		 */
		const _clearTheme = state => {
			if ('function' === typeof state.teardown) {
				state.teardown();
				state.teardown = null;
			}
			_clearStyles(state.styles);
			state.styles = [];
		};
		/**
		 * @private
		 * @used-by {@link bootTheme}
		 */
		const _observeTheme = (doc, state, sync) => {
			let r = null;
			const target = doc?.documentElement;
			if (target && 'function' === typeof globalThis.MutationObserver) {
				const observer = new globalThis.MutationObserver(() => {
					if (null === state.activeTheme) {
						sync();
					}
					else if (null === state.timer) {
						state.timer = setTimeout(() => {
							state.timer = null;
							sync();
						}, RECHECK_DELAY_MS);
					}
				});
				observer.observe(target, {childList: true, subtree: true});
				r = observer;
			}
			return r;
		};
		// 2026-12-24 "Fix Gemini Island active-chat rules and modularize chat and chat-share themes": https://github.com/dmitrii-fediuk/vm/issues/144
		/**
		 * @private
		 * @used-by {@link _applyTheme}
		 * @used-by {@link getThemeRules}
		 */
		const _resolveStrategy = (scope, theme) => {
			const entry = registry.get(scope)?.get(theme);
			const raw = 'function' === typeof entry ? entry() : entry;
			let r = {mount: null, rules: []};
			if (Array.isArray(raw)) {
				r = {mount: null, rules: raw};
			}
			else if (raw && 'object' === typeof raw) {
				r = {
					mount: 'function' === typeof raw.mount ? raw.mount : null,
					rules: Array.isArray(raw.rules) ? raw.rules : []
				};
			}
			return r;
		};
		return {bootTheme, createThemeRuntime, detectTheme, getThemeRules, registerTheme};
	};
	globalThis.dfGeminiTheme = globalThis.dfGeminiTheme || createThemeRuntime();
})();