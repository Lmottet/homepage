import { rm } from 'node:fs/promises';
import path from 'node:path';

/** Start's sitemap step writes pages.json into the public folder; it must never be served. */
export default async function removeServerArtifacts(clientDirectory: string): Promise<void> {
  await rm(path.join(clientDirectory, 'pages.json'), { force: true });
}
