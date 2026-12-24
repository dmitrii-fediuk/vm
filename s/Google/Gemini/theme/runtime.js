// 2026-12-24 Dmitrii Fediuk https://github.com/dmitrii-fediuk
// 2026-12-24 "Support Gemini Island and Angular themes via auto-detected theme modules": https://github.com/dmitrii-fediuk/vm/issues/143
(() => {
	const ANGULAR_SELECTOR = 'chat-window';
	const ISLAND_SELECTOR = 'declared-route-island-page, [data-chat-island-root]';
	const RECHECK_DELAY_MS = 150;
	/**
	 * @used-by {@link createThemeRuntime}
	 * @used-by {@link import('../common.js')}
	 * @used-by {@link import('../new.js')}
	 */
	const createThemeRuntime = () => {
		const registry = new Map();
		/**
		 * @used-by {@link createThemeRuntime}
		 * @used-by {@link import('../common.js')}
		 * @used-by {@link import('../new.js')}
		 */
		const bootTheme = (scope, options = {}) => {
			const addStyle = options.addStyle || globalThis.GM_addStyle;
			const doc = options.document || globalThis.document;
			const sharedRules = Array.isArray(options.sharedRules) ? options.sharedRules : [];
			const sharedStyles = sharedRules.map(css => addStyle(css));
			const state = {activeTheme: null, styles: [], timer: null};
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
					_clearStyles(state.styles);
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
		/**
		 * @used-by {@link _applyTheme}
		 * @used-by {@link createThemeRuntime}
		 */
		const getThemeRules = (scope, theme) => {
			const builder = registry.get(scope)?.get(theme);
			return 'function' === typeof builder ? builder() : [];
		};
		/**
		 * @used-by {@link createThemeRuntime}
		 * @used-by {@link import('./angular/common.js')}
		 * @used-by {@link import('./angular/new.js')}
		 * @used-by {@link import('./island/common.js')}
		 * @used-by {@link import('./island/new.js')}
		 */
		const registerTheme = (scope, theme, buildRules) => {
			if (!registry.has(scope)) {
				registry.set(scope, new Map());
			}
			registry.get(scope).set(theme, buildRules);
		};
		/**
		 * @private
		 * @used-by {@link bootTheme}
		 */
		const _applyTheme = (scope, doc, addStyle, state) => {
			const nextTheme = detectTheme(doc);
			if (nextTheme !== state.activeTheme) {
				_clearStyles(state.styles);
				state.styles = [];
				state.activeTheme = nextTheme;
				if (null !== nextTheme) {
					state.styles = getThemeRules(scope, nextTheme).map(css => addStyle(css));
				}
			}
			return state.activeTheme;
		};
		/**
		 * @private
		 * @used-by {@link _applyTheme}
		 * @used-by {@link bootTheme}
		 */
		const _clearStyles = styles => {
			for (const el of styles) {
				if ('function' === typeof el?.remove) {
					el.remove();
				}
			}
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
		return {bootTheme, createThemeRuntime, detectTheme, getThemeRules, registerTheme};
	};
	globalThis.dfGeminiTheme = globalThis.dfGeminiTheme || createThemeRuntime();
})();