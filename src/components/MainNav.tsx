import { Link } from '@tanstack/react-router';

import { m } from '../paraglide/messages';
import { pages, type PageDefinition } from '../site/pages';
import { pageLabels } from './page-labels';

const navPages = pages.filter((page) => (page as PageDefinition).inNav);

/** The Page nav, driven by the Page registry. The current Page is marked with `> ` in the accent colour. */
export function MainNav() {
  return (
    <nav data-nav aria-label={m.nav_label()}>
      <ul className='m-0 grid list-none gap-1 p-0'>
        {navPages.map((page) => (
          <li key={page.id}>
            <Link
              to={page.path}
              data-page-id={page.id}
              activeOptions={{ exact: true }}
              activeProps={{ 'aria-current': 'page', className: 'text-accent' }}
              inactiveProps={{ className: 'text-fg' }}
              className='block py-0.5 no-underline'
            >
              {({ isActive }) => (
                <>
                  <span aria-hidden='true' className='whitespace-pre text-accent'>
                    {isActive ? '> ' : '  '}
                  </span>
                  {pageLabels[page.id]()}
                </>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
