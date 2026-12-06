// Type-level tests, checked by `tsc` (no test runner): the hand-written Locale union equals Paraglide's. Nothing imports this file.
import type { Locale as ParaglideLocale } from '../paraglide/runtime.js';
import type { Locale } from './locales.ts';

type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

export const isParaglideLocale: Equal<Locale, ParaglideLocale> = true;
