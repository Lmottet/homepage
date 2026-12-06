// PROTOTYPE, wipe me. Builds the Pixel prototype page (#43) from the real built About page.
// `pnpm build`, then `node prototype/pixel/build.mjs [proto file]`, then serve dist/client and open /pixel-proto/.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const client = join(here, '../../dist/client');
const out = join(client, 'pixel-proto');
let html = readFileSync(join(client, 'about/index.html'), 'utf8');

// Drop every script so React never hydrates (it would reject the injected nodes).
html = html.replaceAll(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
html = html.replaceAll(/<link rel="modulepreload"[^>]*>/g, '');
// Desktop slot: in the sidebar foot, right above the socials.
html = html.replace('<ul data-socials="true"', '<div id="pixel-desk" class="pixel-slot" aria-hidden="true"></div><ul data-socials="true"');
// Mobile slot: on the top bar's bottom line, inside the summary.
html = html.replace(/(<summary class="[^"]*">)/, '$1<span id="pixel-mobile" class="pixel-slot pixel-slot--mobile" aria-hidden="true"></span>');
html = html.replace('</body>', '<script src="/pixel-proto/proto.js"></script></body>');

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
copyFileSync(join(here, process.argv[2] ?? 'proto.js'), join(out, 'proto.js'));
console.log('Serve dist/client and open /pixel-proto/');
