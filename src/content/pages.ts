// Per-Page meta: the title and description each Page shows in search results and share cards.
// Keyed by indexable Page id from the Page registry: an indexable Page added to `src/site/pages.ts` fails `tsc` here until
// it has an entry. The Not Found Page has none: its title is the UI String `not_found_title`.
import type { IndexablePageId } from '../site/pages.ts';
import { placeholder, type Localized } from './types.ts';

export interface PageMeta {
  title: Localized<string>;
  description: Localized<string>;
}

export const pageMeta = {
  home: { title: placeholder('Home Page title'), description: placeholder('Home Page description') },
  projects: { title: placeholder('Projects Page title'), description: placeholder('Projects Page description') },
  about: { title: placeholder('About Page title'), description: placeholder('About Page description') },
} satisfies Record<IndexablePageId, PageMeta>;
