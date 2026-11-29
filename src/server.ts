// Runs only at build time: the prerenderer requests each Localized Page through this entry.
import handler, { createServerEntry } from '@tanstack/react-start/server-entry';

import { paraglideMiddleware } from './paraglide/server.js';

export default createServerEntry({
  fetch(request, options) {
    // Pass the original request: the Router rewrite owns de-localization.
    return paraglideMiddleware(request, () => handler.fetch(request, options));
  },
});
