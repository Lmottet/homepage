import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { absoluteUrl } from '../../../src/site/urls.ts';

// Every crawler is welcome. The named group adds nothing for crawlers that honour `*`, but it states the intent for AI
// agents, and `Google-Extended` is a robots.txt token only. A convenience list, not a registry (see decision #5).
// No Content-signal line: none has been decided.
const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'CCBot',
  'Applebot-Extended',
];

/** Writes robots.txt. Compare it byte for byte with production after deploy: Cloudflare zone settings can prepend to it. */
export default async function writeRobots(clientDirectory: string): Promise<void> {
  const groups = [
    ['User-agent: *', 'Allow: /'],
    [...AI_AGENTS.map((agent) => `User-agent: ${agent}`), 'Allow: /'],
    [`Sitemap: ${absoluteUrl('/sitemap.xml')}`],
  ];
  const robots = `${groups.map((lines) => lines.join('\n')).join('\n\n')}\n`;
  await writeFile(path.join(clientDirectory, 'robots.txt'), robots);
}
