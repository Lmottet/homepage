import { useLocation } from '@tanstack/react-router';

import { m } from '../paraglide/messages';
import { getLocale, locales } from '../paraglide/runtime';
import { localizePath } from '../site/locales';

/**
 * One plain link per Locale to the current Page in that Locale (a full document load of the prerendered twin).
 * Works on any Page, Not Found included: it localizes the Router's de-localized pathname.
 */
export function LanguageSwitcher() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = getLocale();
  return (
    <div data-language-switcher role='group' aria-label={m.language_label()} className='flex items-baseline gap-3'>
      <span className='text-[0.78em] font-semibold tracking-label text-muted uppercase'>{m.language_heading()}</span>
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
