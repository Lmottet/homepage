// The Site check: asserts the served Site over HTTP.
// Usage: [SITE_CHECK_TARGET=local|preview|production] node site-check/run.ts <baseUrl>
// Every file in site-check/checks/ is one concern and is loaded automatically.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createContextBase, TARGETS, type KnownGap, type SiteCheckModule, type Target } from './context.ts';

interface Registered {
  label: string;
  run: () => Promise<void> | void;
  knownGap?: KnownGap;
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
export async function runSiteCheck(baseUrl: string, target: Target = 'local'): Promise<number> {
  const base = createContextBase(baseUrl, target);
  const registered: Registered[] = [];
  const modules = await loadModules();
  for (const module of modules) {
    module.register({
      ...base,
      test: (label, run, options) => {
        registered.push({ label: `${module.name} › ${label}`, run, knownGap: options?.knownGap });
      },
    });
  }

  console.log(`Site check against ${base.site.baseUrl} (target ${target}, Site URL ${base.siteUrl})`);
  let failed = 0;
  let skipped = 0;
  for (const { label, run, knownGap } of registered) {
    if (knownGap?.on === target) {
      skipped += 1;
      console.log(`  skip  ${label}\n        known gap on ${target}: ${knownGap.reason}`);
      continue;
    }
    try {
      await run();
      console.log(`  ok    ${label}`);
    } catch (error) {
      failed += 1;
      const message = error instanceof Error ? error.message : String(error);
      console.log(`  FAIL  ${label}\n        ${message.replaceAll('\n', '\n        ')}`);
    }
  }
  const ran = registered.length - skipped;
  const skippedNote = skipped > 0 ? `, ${skipped} skipped (known gaps on ${target})` : '';
  console.log(`${ran - failed}/${ran} passed${skippedNote}`);
  return failed;
}

const isMain = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const baseUrl = process.argv[2];
  if (!baseUrl) {
    console.error('Usage: node site-check/run.ts <baseUrl>');
    process.exit(2);
  }
  const target = process.env.SITE_CHECK_TARGET ?? 'local';
  if (!(TARGETS as readonly string[]).includes(target)) {
    console.error(`SITE_CHECK_TARGET must be one of ${TARGETS.join(', ')} (got "${target}")`);
    process.exit(2);
  }
  const failures = await runSiteCheck(baseUrl, target as Target);
  process.exitCode = failures === 0 ? 0 : 1;
}
