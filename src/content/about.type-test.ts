// Type-level tests for the About Page Content, checked by `tsc` (no test runner). Each `@ts-expect-error` sits alone on
// the line it guards, so only the error under test can satisfy it. Nothing imports this file.
import type { Influence } from './influences.ts';
import type { Initiative } from './initiatives.ts';
import { placeholder } from './types.ts';

const title = placeholder('Initiative title');
const description = placeholder('what changed');
const outcome = placeholder('one-line outcome');

/** An Initiative is a title, a description, a one-line outcome, whether it is featured, and optional tech. */
export const initiative: Initiative = { title, description, outcome, featured: false, tech: ['tech'] };

// @ts-expect-error -- an Initiative is never tied to an org
export const withOrg: Initiative = { title, description, outcome, featured: false, org: 'org' };

// @ts-expect-error -- an Initiative is never tied to a role
export const withRole: Initiative = { title, description, outcome, featured: false, role: 'role' };

// @ts-expect-error -- an Initiative is never tied to dates
export const withDates: Initiative = { title, description, outcome, featured: false, from: 2020, to: 2023 };

// @ts-expect-error -- an Initiative is never tied to a year
export const withYear: Initiative = { title, description, outcome, featured: false, year: 2020 };

/** An Influence is a name, a URL and an optional note. */
export const influence: Influence = { name: 'name', url: 'https://example.com' };

// @ts-expect-error -- the domain is derived from the URL, never typed
export const withDomain: Influence = { name: 'name', url: 'https://example.com', domain: 'example.com' };
