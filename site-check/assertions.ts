// Shared helpers for Site check modules. Lives outside `checks/`, which holds only concern modules.
import assert from 'node:assert/strict';

import type { HTMLElement } from 'node-html-parser';

import { isPlaceholder, type Placeholder } from '../src/content/types.ts';

/** The text a Content value shows on a Page: the value itself, or a Placeholder's hint. */
export function shownText(value: string | Placeholder): string {
  return isPlaceholder(value) ? value.hint : value;
}

/** The single element matching `selector` under `root`; fails unless there is exactly one. */
export function exactlyOne(root: HTMLElement, selector: string, where: string): HTMLElement {
  const found = root.querySelectorAll(selector);
  assert.equal(found.length, 1, `exactly one ${selector} in ${where}`);
  const [first] = found;
  assert.ok(first);
  return first;
}

/** Whether `element` is, or contains, Placeholder markup (`data-placeholder`). */
export function isMarked(element: HTMLElement): boolean {
  // eslint-disable-next-line unicorn/dom-node-dataset -- node-html-parser has no typed dataset
  return element.getAttribute('data-placeholder') !== undefined || element.querySelector('[data-placeholder]') !== null;
}

/** `element` shows `value`, and carries Placeholder markup exactly when `value` is a Placeholder. */
export function assertShows(element: HTMLElement, value: string | Placeholder, what: string): void {
  assert.equal(element.text.trim(), shownText(value), what);
  assert.equal(isMarked(element), isPlaceholder(value), `${what}: data-placeholder only on a Placeholder`);
}

/** Comparator for sorting strings before an order-insensitive comparison. */
export const byText = (a: string, b: string) => a.localeCompare(b);
