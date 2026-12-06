import { Link, rootRouteId } from '@tanstack/react-router';

import { m } from '../paraglide/messages';
import { Prompt } from './Prompt';

/** Default Locale path of the Not Found Page, as in the Page registry. */
export const NOT_FOUND_PATH = '/404';

// Whether the current matches render the Not Found Page (the root `notFoundComponent`: no route below the root matched).
// It is prerendered at `/404` and `/fr/404`, then hydrates at whatever unknown URL Workers served `404.html` for. Root
// `head` and the language switcher key off this rather than the URL, so both renders give the same head tags and hrefs
// (anything that differs is a hydration error).
export function isNotFoundPage(matches: readonly { routeId: string }[]): boolean {
  return matches.at(-1)?.routeId === rootRouteId;
}

/** The Not Found Page content: UI Strings only. Rendered as the root `notFoundComponent`, never as its own route. */
export function NotFound() {
  return (
    <>
      <Prompt command='cd page' />
      <section data-not-found className='mt-2 grid gap-4'>
        <h1 className='m-0 text-strong'>{m.not_found_heading()}</h1>
        <p className='m-0'>{m.not_found_body()}</p>
        <p className='m-0'>
          <Link to='/'>{m.not_found_home()}</Link>
        </p>
      </section>
    </>
  );
}
