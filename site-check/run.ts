// The Site check: asserts the served Site over HTTP.
// Usage: node site-check/run.ts <baseUrl>
// Every file in site-check/checks/ is one concern and is loaded automatically.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createContextBase, type SiteCheckModule } from './context.ts';

interface Registered {
  label: string;
  run: () => Promise<void> | void;
}

const checksDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'checks');

async function loadModules(): Promise<SiteCheckModule[]> {
  const entries = await readdir(checksDirectory);
  const files = entries.filter((file) => file.endsWith('.ts')).toSorted((a, b) => a.localeCompare(b));
  const modules: SiteCheckModule[] = [];
  for (const file of files) {
    const imported = (await import(pathToFileURL(path.join(checksDirectory, file)).href)) as { default: SiteCheckModule };
    modules.push(imported.default);
  }
  return modules;
}

/** Runs every check module against `baseUrl`. Resolves to the number of failed assertions. */
export async function runSiteCheck(baseUrl: string): Promise<number> {
  const base = createContextBase(baseUrl);
  const registered: Registered[] = [];
  const modules = await loadModules();
  for (const module of modules) {
    module.register({
      ...base,
      test: (label, run) => {
        registered.push({ label: `${module.name} › ${label}`, run });
      },
    });
  }

  console.log(`Site check against ${base.site.baseUrl} (Site URL ${base.siteUrl})`);
  let failed = 0;
  for (const { label, run } of registered) {
    try {
      await run();
      console.log(`  ok    ${label}`);
    } catch (error) {
      failed += 1;
      const message = error instanceof Error ? error.message : String(error);
      console.log(`  FAIL  ${label}\n        ${message.replaceAll('\n', '\n        ')}`);
    }
  }
  console.log(`${registered.length - failed}/${registered.length} passed`);
  return failed;
}

const isMain = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const baseUrl = process.argv[2];
  if (!baseUrl) {
    console.error('Usage: node site-check/run.ts <baseUrl>');
    process.exit(2);
  }
  const failures = await runSiteCheck(baseUrl);
  process.exitCode = failures === 0 ? 0 : 1;
}
