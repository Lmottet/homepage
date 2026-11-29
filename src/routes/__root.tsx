import type { ReactNode } from 'react';

import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';

import { getLocale } from '../paraglide/runtime';
import appCss from '../styles/app.css?url';

export const Route = createRootRoute({
  head: () => ({
    // eslint-disable-next-line unicorn/text-encoding-identifier-case -- HTML expects the `utf-8` label
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }, { title: 'Lionel Mottet' }],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootDocument,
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
