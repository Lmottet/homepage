import type { ReactNode } from 'react';

import { Link, useLocation } from '@tanstack/react-router';

import { profile } from '../content/profile';
import { m } from '../paraglide/messages';
import { SITE_URL } from '../site/config';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MainNav } from './MainNav';
import { Pixel } from './Pixel';

const promptLine = `~/${new URL(SITE_URL).host}`;

function OwnerName() {
  return <span className='font-semibold text-strong lowercase'>{profile.name}</span>;
}

// The Console shell (variant A) around every Page, Not Found included.
// Desktop (`md` and up): a 240px sticky sidebar with name, prompt line, nav and, at its foot, `menuExtra` and the switcher.
// Below `md`: a top bar whose "menu" opens the nav, switcher and `menuExtra` (a `<details>`, so it works without JavaScript).
// `menuExtra` is the slot for what the navigation carries on every Page (the socials).
// The nav's 2ch gutter is the sidebar's grid: markers (`> `, social icons) hang in it, words start after it.
// Pixel, the owner's cat, sleeps on a hairline: at the sidebar foot, the full-width line above the socials; below `md`,
// the top bar's bottom line, which stays under him when the menu opens.
export function SiteLayout({ children, menuExtra }: Readonly<{ children: ReactNode; menuExtra?: ReactNode }>) {
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <div className='md:grid md:grid-cols-[240px_minmax(0,1fr)]'>
      <aside className='sticky top-0 hidden h-screen flex-col justify-between gap-8 self-start border-r border-line px-4 py-6 md:flex'>
        <div className='grid gap-8'>
          <div>
            <OwnerName />
            {/* Links Home in the current Locale, styled as before. The nav's Home is the real link: this one is hidden
                from assistive tech and the tab order, so nothing is announced or focused twice. */}
            <div>
              <Link to='/' aria-hidden='true' tabIndex={-1} className='text-muted no-underline hover:underline'>
                {promptLine}
              </Link>
            </div>
          </div>
          <MainNav />
        </div>
        <div className='grid gap-4'>
          <div className='-mx-4 border-b border-line px-4'>
            <Pixel place='sidebar' />
          </div>
          {menuExtra}
          <LanguageSwitcher />
        </div>
      </aside>

      {/* Keyed on the path so the menu closes after an in-app navigation. */}
      <details key={pathname} className='group border-b border-line md:hidden'>
        <summary className='flex cursor-pointer list-none items-center border-line px-4 py-3 group-open:border-b [&::-webkit-details-marker]:hidden'>
          <OwnerName />
          <Pixel place='bar' />
          <span className='rounded-console border border-line px-3 py-0.5'>
            <span className='group-open:hidden'>{m.menu_open()}</span>
            <span className='hidden group-open:inline'>{m.menu_close()}</span>
          </span>
        </summary>
        <div className='grid gap-4 px-4 pt-3 pb-4'>
          <MainNav />
          {menuExtra}
          <LanguageSwitcher />
        </div>
      </details>

      <main className='min-w-0 px-4 pt-6 pb-12 md:px-12 md:pt-12 md:pb-16'>
        <div className='max-w-[80ch]'>{children}</div>
      </main>
    </div>
  );
}
