// The Prose renderer: a Markdown subset turned into React elements at build time.
// - A blank line starts a block. A block whose every line starts with `- ` is a list; any other block is a paragraph.
// - Inline: `[text](url)` links (http(s) or site-relative only, otherwise plain text), `**strong**`, `*emphasis*`.
// Raw HTML is never rendered as HTML: everything else is text, which React escapes.
// Plain `.ts` (createElement, no JSX) so the Site check can load it under Node.
import { createElement, Fragment, type ReactNode } from 'react';

const SAFE_HREF = /^(?:https?:\/\/|\/(?!\/))/i;

interface InlineToken {
  /** Index just past the token. */
  end: number;
  render: (key: number) => ReactNode;
}

function linkAt(text: string, start: number): InlineToken | undefined {
  const textEnd = text.indexOf('](', start);
  const hrefEnd = textEnd === -1 ? -1 : text.indexOf(')', textEnd + 2);
  if (hrefEnd === -1) return undefined;
  const label = text.slice(start + 1, textEnd);
  const href = text.slice(textEnd + 2, hrefEnd);
  if (label === '' || href === '' || label.includes('[') || /\s/.test(href)) return undefined;
  const children = renderInline(label);
  return {
    end: hrefEnd + 1,
    render: (key) => (SAFE_HREF.test(href) ? createElement('a', { key, href }, ...children) : createElement(Fragment, { key }, ...children)),
  };
}

function wrappedAt(text: string, start: number, marker: string, tag: 'strong' | 'em'): InlineToken | undefined {
  const close = text.indexOf(marker, start + marker.length);
  const inner = close === -1 ? '' : text.slice(start + marker.length, close);
  return inner === '' || inner.includes('*')
    ? undefined
    : { end: close + marker.length, render: (key) => createElement(tag, { key }, ...renderInline(inner)) };
}

function tokenAt(text: string, index: number): InlineToken | undefined {
  if (text[index] === '[') return linkAt(text, index);
  if (text.startsWith('**', index)) return wrappedAt(text, index, '**', 'strong');
  if (text[index] === '*') return wrappedAt(text, index, '*', 'em');
  return undefined;
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let plainStart = 0;
  let index = 0;
  while (index < text.length) {
    const token = tokenAt(text, index);
    if (token) {
      if (index > plainStart) nodes.push(text.slice(plainStart, index));
      nodes.push(token.render(nodes.length));
      index = token.end;
      plainStart = index;
    } else {
      index += 1;
    }
  }
  if (plainStart < text.length) nodes.push(text.slice(plainStart));
  return nodes;
}

function renderBlock(block: string, key: number): ReactNode {
  const lines = block.split('\n').map((line) => line.trim());
  return lines.every((line) => line.startsWith('- '))
    ? createElement(
        'ul',
        { key },
        // Prose list items have no identity beyond their position.
        // eslint-disable-next-line @eslint-react/no-array-index-key
        lines.map((line, index) => createElement('li', { key: index }, ...renderInline(line.slice(2).trim()))),
      )
    : createElement('p', { key }, ...renderInline(lines.join(' ')));
}

/** Renders one Prose string (see `Prose` in src/content/types.ts). */
export function renderProse(source: string): ReactNode {
  const blocks = source
    .replaceAll('\r\n', '\n')
    .split(/\n[\t ]*\n/)
    .map((block) => block.trim())
    .filter((block) => block !== '');
  return createElement(Fragment, null, ...blocks.map((block, index) => renderBlock(block, index)));
}
