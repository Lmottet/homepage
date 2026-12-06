// Post-build steps on the static output (dist/client). Every file in ./steps runs once, in file-name order.
// Adding a step = adding a file that default-exports `(clientDirectory: string) => Promise<void> | void`.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', '..');
const clientDirectory = path.join(root, 'dist', 'client');
const stepsDirectory = path.join(import.meta.dirname, 'steps');

const entries = await readdir(stepsDirectory);
const files = entries.filter((file) => file.endsWith('.ts')).toSorted((a, b) => a.localeCompare(b));
for (const file of files) {
  type PostBuildStep = (clientDirectory: string) => Promise<void> | void;
  const step = (await import(pathToFileURL(path.join(stepsDirectory, file)).href)) as { default: PostBuildStep };
  console.log(`post-build: ${file}`);
  await step.default(clientDirectory);
}
