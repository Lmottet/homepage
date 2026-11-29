import { m } from '../paraglide/messages';
import type { PageId } from '../site/pages';

// One nav label per Page id. A new Page in the registry is a type error here until it gets a label.
// Keep the static `m.key()` calls: `inlang check` only sees messages used that way.
export const pageLabels: Record<PageId, () => string> = {
  home: () => m.nav_home(),
  projects: () => m.nav_projects(),
  about: () => m.nav_about(),
};
