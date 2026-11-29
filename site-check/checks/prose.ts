import { renderToStaticMarkup } from 'react-dom/server';

import assert from 'node:assert/strict';

import { renderProse } from '../../src/components/render-prose.ts';
import { defineCheck } from '../context.ts';

// Until the owner writes real Prose, no served Page carries any (every Prose field is a Placeholder), so this concern
// renders a neutral sample through the same renderer the Pages use and asserts the HTML it produces.
const SAMPLE = `First paragraph with a [link](https://example.com) and *emphasis*
that wraps onto a second line.

**Strong** text and <script>alert(1)</script> <b>raw</b> HTML.

- one item
- two [items](/projects)

A [bad link](javascript:void) and a [mail link](mailto:someone).`;

const EXPECTED = [
  '<p>First paragraph with a <a href="https://example.com">link</a> and <em>emphasis</em> that wraps onto a second line.</p>',
  '<p><strong>Strong</strong> text and &lt;script&gt;alert(1)&lt;/script&gt; &lt;b&gt;raw&lt;/b&gt; HTML.</p>',
  '<ul><li>one item</li><li>two <a href="/projects">items</a></li></ul>',
  '<p>A bad link and a mail link.</p>',
].join('');

export default defineCheck('prose', ({ test }) => {
  test('Prose renders paragraphs, links, emphasis and - lists, never raw HTML', () => {
    assert.equal(renderToStaticMarkup(renderProse(SAMPLE)), EXPECTED);
  });
});
