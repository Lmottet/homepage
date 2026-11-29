import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { ALLOW_PLACEHOLDERS } from '../../../src/content/launch.ts';

/** Exposes build-time settings to the Site check over HTTP, so it checks the value the served Site was built with. */
export default async function writeBuildInfo(clientDirectory: string): Promise<void> {
  const info = { allowPlaceholders: ALLOW_PLACEHOLDERS };
  await writeFile(path.join(clientDirectory, 'build-info.json'), `${JSON.stringify(info)}\n`);
}
