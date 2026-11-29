import { parse, type HTMLElement } from 'node-html-parser';

import { SITE_URL } from '../src/site/config.ts';
import { localizedPages, type LocalizedPage } from '../src/site/pages.ts';

/** One HTTP response as the Site check sees it. Redirects are never followed. */
export interface SiteResponse {
  url: string;
  status: number;
  headers: Headers;
  body: string;
  /** Parsed body, for HTML responses. */
  html: () => HTMLElement;
}

export interface SiteClient {
  /** The origin under test (wrangler dev, a preview URL or production). Not the Site URL. */
  baseUrl: string;
  /** GET a path or an absolute URL. Responses are cached per URL, so modules can share fetches. */
  get: (pathOrUrl: string) => Promise<SiteResponse>;
}

/** Where the Site under test is served. Set with `SITE_CHECK_TARGET`; `local` (wrangler dev) by default. */
export type Target = 'local' | 'preview' | 'production';

export const TARGETS: readonly Target[] = ['local', 'preview', 'production'];

/** A platform behaviour on one Target that the Site cannot work around. The test is reported as skipped there, never hidden. */
export interface KnownGap {
  on: Target;
  reason: string;
}

export interface TestOptions {
  knownGap?: KnownGap;
}

export interface CheckContext {
  site: SiteClient;
  /** Where the Site under test is served. */
  target: Target;
  /** The canonical Site URL (`src/site/config.ts`). Absolute URLs in the HTML must use it, never `baseUrl`. */
  siteUrl: string;
  /** Every Page × Locale from the Page registry. */
  localizedPages: readonly LocalizedPage[];
  /** Register one named assertion. Throw (for example with `node:assert`) to fail it. */
  test: (label: string, run: () => Promise<void> | void, options?: TestOptions) => void;
}

export interface SiteCheckModule {
  /** Short concern name, shown as a prefix in the report. */
  name: string;
  /** Registers this concern's assertions through `ctx.test`. */
  register: (ctx: CheckContext) => void;
}

export function defineCheck(name: string, register: (ctx: CheckContext) => void): SiteCheckModule {
  return { name, register };
}

export function createSiteClient(baseUrl: string): SiteClient {
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const cache = new Map<string, Promise<SiteResponse>>();

  async function fetchOnce(url: string): Promise<SiteResponse> {
    const response = await fetch(url, { redirect: 'manual' });
    const body = await response.text();
    let parsed: HTMLElement | undefined;
    return {
      url,
      status: response.status,
      headers: response.headers,
      body,
      html: () => (parsed ??= parse(body)),
    };
  }

  return {
    baseUrl: base,
    get: (pathOrUrl) => {
      const url = pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://') ? pathOrUrl : `${base}${pathOrUrl}`;
      let pending = cache.get(url);
      if (!pending) {
        pending = fetchOnce(url);
        cache.set(url, pending);
      }
      return pending;
    },
  };
}

export function createContextBase(baseUrl: string, target: Target): Omit<CheckContext, 'test'> {
  return { site: createSiteClient(baseUrl), target, siteUrl: SITE_URL, localizedPages: localizedPages() };
}
