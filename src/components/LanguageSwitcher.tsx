import { useSyncExternalStore } from 'react';

import { useLocation, useRouterState } from '@tanstack/react-router';

import { m } from '../paraglide/messages';
import { getLocale, locales } from '../paraglide/runtime';
import { localizePath } from '../site/locales';
import { isNotFoundPage, NOT_FOUND_PATH } from './NotFound';

/** Nothing to unsubscribe from: the hydrated flag never changes after the first client render. */
function unsubscribe(): void {
  // no subscription to undo
}
const subscribeToNothing = () => unsubscribe;

/** `false` in the prerendered HTML and during hydration, `true` once hydrated (React re-renders with the client value). */
function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

// One plain link per Locale to the current Page in that Locale (a full document load of the prerendered twin).
// Works on any Page, Not Found included: it localizes the Router's de-localized pathname.
export function LanguageSwitcher() {
  const locationPath = useLocation({ select: (location) => location.pathname });
  // The Not Found Page is prerendered once at `/404` but hydrates at whatever unknown URL Workers served it for. Its first
  // render links to the Not Found Pages (the prerendered hrefs, so hydration matches); once hydrated, the links swap to
  // the twin of the URL actually visited (`/fr/nope` -> `/nope`), so switching never loses the visitor's place.
  const isNotFound = useRouterState({ select: (state) => isNotFoundPage(state.matches) });
  const isHydrated = useIsHydrated();
  const pathname = isNotFound && !isHydrated ? NOT_FOUND_PATH : locationPath;
  const current = getLocale();
  return (
    // No visible label (the group is labelled for assistive tech): the Locales start on the nav's 2ch text line, less
    // the links' own padding.
    <div data-language-switcher role='group' aria-label={m.language_label()} className='flex items-baseline gap-3 ps-[calc(2ch-0.125rem)]'>
      {locales.map((locale) => (
        <a
          key={locale}
          href={localizePath(pathname, locale)}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === current ? 'true' : undefined}
          className={locale === current ? 'px-0.5 font-semibold text-accent no-underline' : 'px-0.5 text-muted no-underline hover:underline'}
        >
          {locale}
        </a>
      ))}
    </div>
  );
}
