import { createRouter } from '@tanstack/react-router';

import { deLocalizeUrl, localizeUrl } from './paraglide/runtime';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  return createRouter({
    routeTree,
    trailingSlash: 'never',
    scrollRestoration: true,
    // File routes carry no Locale: the rewrite strips `/fr` on the way in and adds it back on the way out.
    rewrite: {
      input: ({ url }) => deLocalizeUrl(url),
      output: ({ url }) => localizeUrl(url),
    },
  });
}
