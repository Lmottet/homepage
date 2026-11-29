// Runs only at build time: the prerenderer requests each Localized Page through this entry.
import handler, { createServerEntry } from '@tanstack/react-start/server-entry';

import { paraglideMiddleware } from './paraglide/server.js';
import { localizedPages } from './site/pages.ts';

// The Not Found Page has no route: it is the root notFoundComponent, exactly what the browser hydrates when Workers
// serve `404.html` at an unknown URL. The prerenderer fails on a 404, so its paths (`/404`, `/fr/404`) answer 200 here.
const notFoundPaths = new Set(
  localizedPages()
    .filter(({ page }) => page.id === 'notFound')
    .map(({ path }) => path),
);

export default createServerEntry({
  async fetch(request, options) {
    // Pass the original request: the Router rewrite owns de-localization.
    const response = await paraglideMiddleware(request, () => handler.fetch(request, options));
    const isNotFoundPage = response.status === 404 && notFoundPaths.has(new URL(request.url).pathname);
    return isNotFoundPage ? new Response(response.body, { status: 200, headers: response.headers }) : response;
  },
});
