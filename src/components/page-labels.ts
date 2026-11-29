import { m } from '../paraglide/messages';
import type { NavPage } from '../site/pages';

// One nav label per nav Page id. A new `inNav` Page in the registry is a type error here until it gets a label.
// Keep the static `m.key()` calls: `inlang check` only sees messages used that way.
export const pageLabels: Record<NavPage['id'], () => string> = {
  home: () => m.nav_home(),
  projects: () => m.nav_projects(),
  about: () => m.nav_about(),
};
