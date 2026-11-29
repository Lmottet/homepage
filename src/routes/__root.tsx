import type { ReactNode } from 'react';

import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';

import { isNotFoundPage, NotFound } from '../components/NotFound';
import { SiteLayout } from '../components/SiteLayout';
import { Socials } from '../components/Socials';
import { profile } from '../content/profile';
import { m } from '../paraglide/messages';
import { getLocale } from '../paraglide/runtime';
import appCss from '../styles/app.css?url';

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      // eslint-disable-next-line unicorn/text-encoding-identifier-case -- HTML expects the `utf-8` label
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: profile.name },
      // The Not Found Page has no route of its own, so its head tags live here: see isNotFoundPage.
      ...(isNotFoundPage(matches) ? [{ title: m.not_found_title() }, { name: 'robots', content: 'noindex' }] : []),
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang={getLocale()}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Every Page renders inside the Console layout (sidebar or top bar, nav, language switcher). */
function RootLayout() {
  return (
    <SiteLayout menuExtra={<Socials />}>
      <Outlet />
    </SiteLayout>
  );
}
