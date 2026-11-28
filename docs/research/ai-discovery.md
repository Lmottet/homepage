# AI discovery: Cloudflare zone settings, robots.txt, llms.txt, JSON-LD

Research for issue #5 (map #1). Sources were read on 2026-11-28. Each claim links to its source. Statements marked **Inference** or **Unverified** are not stated by a primary source.

## TL;DR

- **Cloudflare can change our `robots.txt`.** Managed `robots.txt` **prepends** Cloudflare's directives to the file the zone serves. It does this only when **Bot Preference Sync** is on and at least one AI policy is set to something other than Allow. If every policy is Allow, the file goes out unchanged.
- **New domains default to Allow.** For new domains, the AI Crawler and Agent access policies (formerly called "Block AI bots") default to **Allow** for Search, Agents and Training. We still need to check them, because zone onboarding asks about them and a wrong click there blocks crawlers.
- **Bot Fight Mode is the risky setting.** It cannot be bypassed with WAF skip, allow or bypass rules. Keep it **off**.
- **`llms.txt`** is Markdown: an H1, a blockquote, then H2 link lists. A file covers the URLs under its own path, which allows one file per Locale. `llms-full.txt` is a community convention with no spec. Google says AI Overviews need no special files.
- **JSON-LD:** `WebSite` goes on the home page only. `ProfilePage` with `mainEntity: Person` goes on About/CV. Set `inLanguage` (BCP 47) on the page-level node, never on `Person`. `sameAs` URLs stay Placeholders until the owner supplies them.

## 1. Cloudflare zone features vs. our `robots.txt`

### Managed `robots.txt` (with Content Signals)

Source: [Cloudflare, robots.txt setting](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/) ([raw md](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/index.md))

- Cloudflare "detects whether your origin server already has a `robots.txt` file", which it confirms by an HTTP `200` response.
- "Cloudflare will prepend our managed `robots.txt` before your existing `robots.txt`, combining both into a single response."
- It only adds content when **Enable Bot Preference Sync** is on and at least one of Search, Agent or Training is set to Block, Block on pages with ads, or (Training only) Disallow. "With every policy set to allow, there is nothing to prepend and your `robots.txt` is served unchanged."
- The prepended block contains the Content Signals Policy comments, a line such as `Content-signal: search=yes, ai-train=no`, and `Disallow: /` for GPTBot, ClaudeBot, CCBot, Bytespider, Google-Extended and others.
- If the zone has no `robots.txt`, Cloudflare serves its own file. On Free zones without a `robots.txt`, a request returns the commented Content Signals Policy, which has no directives ([Cloudflare blog, Content Signals Policy](https://blog.cloudflare.com/content-signals-policy)).
- The feature is available on all plans.
- Google Search Console may report "Syntax not understood" for `Content-signal` lines. Cloudflare says it has seen no impact on crawling or SEO.
- **Where to set it:** Security > Settings > filter "Bot traffic" > AI Crawler and Agent access policies > **Enable Bot Preference Sync**.
- **Inference (not documented):** the docs never mention Workers. With static assets only, the "origin" is the Worker's asset response. Our prerendered `robots.txt` returns `200`, so Cloudflare would treat it as an existing file and prepend to it if Sync is active. The post-deploy check in the checklist settles this.

### AI Crawler and Agent access policies (formerly "Block AI bots")

Source: [Cloudflare, AI Crawler and Agent access policies](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/) (page last updated 2026-11-02)

- Policies are set per behaviour: **Search**, **Agent** and **Training**. The actions are Block, Block on pages with ads, Allow (do not block), and Disallow (Training only, applied through `robots.txt`).
- "For new domains, **Search**, **Agents**, and **Training** use **Allow (do not block)** by default." Personal Agents can be set during zone onboarding. Personal Agents inherit the Agents policy.
- With Bot Preference Sync on, Training "Disallow" also **blocks training crawlers at the edge**. Mixed-purpose (Search + Training) crawlers are exempt from that edge block.
- The page uses Free-plan naming ("Block AI bots") and lists the feature in [Free plan features](https://developers.cloudflare.com/bots/plans/free/).
- Location: Security > Settings > Bot traffic > AI Crawler and Agent access policies.

### AI Crawl Control (formerly AI Audit)

Sources: [AI Crawl Control overview](https://developers.cloudflare.com/ai-crawl-control/), [Manage AI crawlers](https://developers.cloudflare.com/ai-crawl-control/features/manage-ai-crawlers/)

- It is available on all plans and gives visibility "automatically". It also tracks `robots.txt` violations.
- Setting a crawler to **Block** creates or updates a **WAF custom rule** on the zone. To audit it, look for AI-crawler block rules under WAF custom rules.
- On Free, crawlers are detected by user agent only.
- **Unverified:** no fetched page states the default per-crawler action. Inspect the Security tab of AI Crawl Control and make sure nothing is set to Block.

### Bot Fight Mode

Source: [Cloudflare, Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)

- It challenges traffic that matches known bot patterns, such as cloud hosting providers and headless browsers, across the whole domain.
- "You cannot bypass or skip Bot Fight Mode using WAF custom rules or Page Rules." Skip, Bypass and Allow actions have no effect because it runs outside the Ruleset Engine.
- **Unverified:** a search summary claimed verified bots are excluded under Bot Fight Mode. No fetched page confirmed it. The docs do not name GPTBot, ClaudeBot or PerplexityBot as verified bots ([Verified bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/)).
- The default state is not documented. Toggle it at Security > Settings > Bot traffic > Bot fight mode.
- **Recommendation:** keep it **off**. It cannot be scoped, so leaving it on could challenge AI fetchers we want to let in.

### AI Labyrinth

Source: [Cloudflare, AI Labyrinth](https://developers.cloudflare.com/bots/additional-configurations/ai-labyrinth/)

- It injects invisible `nofollow` links that trap crawlers which ignore no-crawl instructions. Compliant bots "safely ignore this honeypot", and the docs say it has no SEO impact.
- The setup steps say "turn on", so it appears to be off by default. Keep it off: we have no no-crawl rules to protect.

### Google-Extended (affects what we put in `robots.txt`)

Source: [Google common crawlers](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers)

- `Google-Extended` is a `robots.txt` token only, with no separate HTTP user agent. It controls Gemini training and grounding.
- It "does not impact a site's inclusion in Google Search nor is it used as a ranking signal".
- Google intends to support the AIPREF training-preference token `user-agent: __usage_ai-training` in early 2027.

## 2. Settings checklist (lionelmottet.dev zone)

The Cloudflare dashboard path for every item is **Security > Settings > filter "Bot traffic"**.

- [ ] **Zone onboarding:** when asked about AI crawlers or Personal Agents, choose **Allow (do not block)**.
- [ ] **AI Crawler and Agent access policies:** set Search = **Allow**, Agent = **Allow**, Training = **Allow**. Personal Agents inherit Allow.
- [ ] **Enable Bot Preference Sync:** **off**. While every policy is Allow it prepends nothing, but leaving it off removes the risk entirely.
- [ ] **Bot fight mode:** **off**. WAF rules cannot bypass it.
- [ ] **AI Labyrinth:** **off**.
- [ ] **AI Crawl Control > Security tab:** no crawler set to Block. Under **WAF > Custom rules**, there should be no AI-crawler block rules.
- [ ] **Post-deploy check (required):** `curl -s https://lionelmottet.dev/robots.txt` and diff the output against `dist/.../robots.txt`. They must match byte for byte, with no prepended `Content-signal` or `Disallow` block. Also confirm `/llms.txt` returns `200`.
  - Zone features only apply on the `lionelmottet.dev` zone. The `wrangler dev` verify step and `workers.dev` PR preview URLs **cannot** show a prepend, good or bad. This check has to run against production after `wrangler deploy`, or be done by hand once and again after any dashboard change.
- [ ] Re-run the check whenever Cloudflare renames or adds bot settings. Both "Block AI bots" and "AI Audit" have already been renamed.

## 3. Recommended file formats

### `robots.txt` (prerendered, served as a static asset)

Explicit allow, with the named AI tokens so the intent is clear. A `User-agent: *` group already covers most crawlers, so the named group documents intent rather than enabling anything. Google-Extended is included because it is a token only.

```text
User-agent: *
Allow: /

User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: CCBot
User-agent: Applebot-Extended
Allow: /

Sitemap: https://lionelmottet.dev/sitemap.xml
```

Build the `Sitemap` line from `SITE_URL`. The list of AI user agents is a convenience list, not a sourced registry. Do not add a `Content-signal` line unless a decision is made to. If one is added, Search Console may report "Syntax not understood" (see managed `robots.txt` above).

### `llms.txt`

Source: [llmstxt.org](https://llmstxt.org/)

- The format is Markdown: an optional BOM, **H1 site name (the only required part)**, a blockquote summary, optional non-heading detail, then H2 sections of link lists written as `- [name](url): notes`. An H2 named `Optional` holds links an agent can skip.
- **Location:** the file can sit at `/llms.txt` or "at any subpath". "A file covers the URLs under its path, and where more than one file applies, agents should use the most specific one."
- **Multilingual (derived from the subpath rule, not a spec section):** emit `/llms.txt` for `en` (the Default Locale, no prefix), `/fr/llms.txt` and `/de/llms.txt`. Each file links only its own Localized Pages. Put a "Other languages" H2 in `/llms.txt` that links the two other files. All three are generated from Content, so a missing translation fails the build.
- **Optional extras from the spec:** Markdown copies of pages at `page.md` or `index.html.md`. Pages can advertise them with `<link rel="alternate" type="text/markdown">`, and point to their `llms.txt` with `rel="describedby"`, either in HTML or in a `Link:` header. These are low priority for a four-Page site.
- **`llms-full.txt`:** llmstxt.org does not define it. It is a community convention: all page Markdown concatenated into one file. It is optional. With four short Pages, the full text adds little over `llms.txt` plus HTML, so skip it unless it turns out to be trivially cheap to generate.
- **Expectation setting:** Google says "You don't need to create new machine readable files, AI text files, or markup to appear in these features." ([Google, AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)). `llms.txt` is a cheap extra, not a ranking lever.

Skeleton:

```markdown
# <Site name Placeholder>

> <One-line summary Placeholder, from Content>

<Short bio paragraph from Content>

## Pages
- [Home](https://lionelmottet.dev/): ...
- [Projects](https://lionelmottet.dev/projects): ...
- [About / CV](https://lionelmottet.dev/about): ...
- [Contact](https://lionelmottet.dev/contact): ...

## Other languages
- [Français](https://lionelmottet.dev/fr/llms.txt)
- [Deutsch](https://lionelmottet.dev/de/llms.txt)
```

The final paths depend on the URL-scheme decision.

### JSON-LD

Sources: [Google, ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page), [Google, Site names](https://developers.google.com/search/docs/appearance/site-names), [schema.org/ProfilePage](https://schema.org/ProfilePage), [schema.org/inLanguage](https://schema.org/inLanguage), [Google, AI features](https://developers.google.com/search/docs/appearance/ai-features)

Rules from the sources:

- **`WebSite`** "must be on the home page". Required: `name` and a canonical home `url`. `alternateName` is optional. Google does **not** support site names at subdirectory level, so `/fr/` and `/de/` cannot get their own site name. Use one `WebSite` with `url: https://lionelmottet.dev/`. Putting it on the Localized home pages too is harmless, but it must use the same `name` and `url`.
- **`ProfilePage`** is for pages whose "primary focus ... must be a single person ... affiliated with the overall website". An "About Me" page is given as a valid example. Required: `mainEntity` (`Person`) with `name`. Recommended: `dateCreated`, `dateModified`, plus `alternateName`, `description`, `identifier`, `image` (never a placeholder image) and `sameAs` on `Person`. Leave out `interactionStatistic` and `agentInteractionStatistic`: we have no real figures.
- **`inLanguage`** belongs to `CreativeWork`, so it goes on `WebPage`, `ProfilePage` or `WebSite`, **not** on `Person`. Its value is a BCP 47 code: `en`, `fr` or `de` for each Localized Page.
- Structured data must match visible text, so every JSON-LD value must come from the same Content that renders the page. No special schema is needed for AI features.
- **`sameAs`**: external profile URLs. They are **Placeholders** until the owner supplies them, and the build must not emit placeholder URLs.

JSON-LD practice (not a Google requirement): give `Person` and `WebSite` stable `@id`s (`https://lionelmottet.dev/#person`, `https://lionelmottet.dev/#website`) and reference them from each page's node. That way every Localized Page describes the same entity.

About/CV page, `fr` Localized Page:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://lionelmottet.dev/#person",
      "name": "<Name Placeholder>",
      "url": "https://lionelmottet.dev/",
      "description": "<Byline Placeholder, localized>",
      "sameAs": ["<Profile URL Placeholder>"]
    },
    {
      "@type": "WebSite",
      "@id": "https://lionelmottet.dev/#website",
      "url": "https://lionelmottet.dev/",
      "name": "<Site name Placeholder>"
    },
    {
      "@type": "ProfilePage",
      "@id": "https://lionelmottet.dev/fr/about#page",
      "url": "https://lionelmottet.dev/fr/about",
      "inLanguage": "fr",
      "isPartOf": { "@id": "https://lionelmottet.dev/#website" },
      "mainEntity": { "@id": "https://lionelmottet.dev/#person" },
      "dateModified": "<build or Content date>"
    }
  ]
}
```

Other Pages use `WebPage` with the same `inLanguage`, `isPartOf` and `about` → `#person` pattern. The home page carries the full `WebSite` node. Inline JSON-LD affects the open CSP decision, which needs `script-src` hash or nonce handling.

## Open points for the map

- Run the production `robots.txt` diff after the first deploy. That confirms the Workers static assets inference.
- Whether to add an explicit `Content-signal: search=yes, ai-input=yes, ai-train=yes` line to our own `robots.txt` is a preference call, not a requirement.
