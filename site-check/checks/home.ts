import assert from 'node:assert/strict';

import { initiatives } from '../../src/content/initiatives.ts';
import { profile } from '../../src/content/profile.ts';
import { isPlaceholder, localize } from '../../src/content/types.ts';
import { assertShows, exactlyOne, shownText } from '../assertions.ts';
import { defineCheck } from '../context.ts';

// Markup hooks (stable attributes, not visual classes):
//   <main> … <h1>name</h1> <p data-profile="headline">…</p> <p data-profile="short-bio">…</p>
//   <ul data-featured-initiatives><li data-initiative> [data-initiative-title] [data-initiative-outcome]</li></ul>, before Featured Projects
//   <ul data-socials><li data-social>…</li></ul>
// A Placeholder renders as an element with `data-placeholder` whose text is its hint.

export default defineCheck('home', ({ site, localizedPages, test }) => {
  for (const { page, locale, path } of localizedPages) {
    if (page.id !== 'home') continue;

    test(`${path} bio block shows the profile from Content`, async () => {
      const response = await site.get(path);
      const html = response.html();
      assert.equal(exactlyOne(html, 'h1', path).text.trim(), profile.name, `h1 on ${path}`);
      const main = exactlyOne(html, 'main', path);
      assertShows(exactlyOne(main, '[data-profile="headline"]', path), localize(profile.headline, locale), `headline on ${path}`);
      assertShows(exactlyOne(main, '[data-profile="short-bio"]', path), localize(profile.shortBio, locale), `short bio on ${path}`);
    });

    test(`${path} shows every Featured Initiative from Content, title and outcome, in file order, before Featured Projects`, async () => {
      const response = await site.get(path);
      const main = exactlyOne(response.html(), 'main', path);
      const list = exactlyOne(main, '[data-featured-initiatives]', path);
      const featured = initiatives.filter((initiative) => initiative.featured);
      assert.ok(featured.length > 0, 'at least one Featured Initiative in Content');
      const entries = list.querySelectorAll('[data-initiative]');
      assert.equal(entries.length, featured.length, `Featured Initiatives on ${path}`);
      for (const [index, initiative] of featured.entries()) {
        const entry = entries[index];
        const where = `Featured Initiative ${index} on ${path}`;
        assert.ok(entry, where);
        assertShows(exactlyOne(entry, '[data-initiative-title]', where), localize(initiative.title, locale), `${where} title`);
        assertShows(exactlyOne(entry, '[data-initiative-outcome]', where), localize(initiative.outcome, locale), `${where} outcome`);
      }
      const html = main.toString();
      assert.ok(
        html.indexOf('data-featured-initiatives') < html.indexOf('data-featured-projects'),
        `Featured Initiatives come before Featured Projects on ${path}`,
      );
    });

    test(`${path} lists every social from Content, in file order`, async () => {
      const response = await site.get(path);
      const main = exactlyOne(response.html(), 'main', path);
      const entries = exactlyOne(main, '[data-socials]', path).querySelectorAll('[data-social]');
      assert.equal(entries.length, profile.socials.length, `socials on ${path}`);
      for (const [index, social] of profile.socials.entries()) {
        const entry = entries[index];
        assert.ok(entry, `social ${index} on ${path}`);
        const links = entry.querySelectorAll('a');
        if (isPlaceholder(social.url)) assert.equal(links.length, 0, `social ${index} on ${path}: no link to a Placeholder URL`);
        else assert.equal(links[0]?.getAttribute('href'), social.url, `social ${index} href on ${path}`);
        for (const value of [social.network, social.handle]) {
          assert.ok(entry.text.includes(shownText(value)), `social ${index} on ${path} shows "${shownText(value)}"`);
        }
      }
    });
  }

  // Literal anchor from the ticket, independent of the Content module.
  test('/ and /fr have one h1 with the name', async () => {
    for (const path of ['/', '/fr']) {
      const response = await site.get(path);
      const h1 = response.html().querySelectorAll('h1');
      assert.deepEqual(
        h1.map((element) => element.text.trim()),
        ['Lionel Mottet'],
        `h1 on ${path}`,
      );
    }
  });
});
