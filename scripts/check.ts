// Runs the full check sequence locally, in the same order as the CI `check` job.
// Each step is a package.json script, executed from its own definition so nothing here calls `pnpm`
// (pnpm is not necessarily on PATH locally). Usage: node scripts/check.ts
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

const CHECK_STEPS = ['paraglide', 'format:check', 'lint', 'typecheck', 'i18n:check', 'build', 'site-check:dev'] as const;

const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
const binPath = path.join(root, 'node_modules', '.bin');
// Windows spells it `Path`; reuse whichever key exists so the child sees one PATH.
const pathKey = Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';
const environment = { ...process.env, [pathKey]: `${binPath}${path.delimiter}${process.env[pathKey] ?? ''}` };

for (const step of CHECK_STEPS) {
  const command = manifest.scripts[step];
  if (!command) {
    console.error(`check: missing package script "${step}"`);
    process.exit(1);
  }
  console.log(`\n> ${step}: ${command}`);
  const result = spawnSync(command, { cwd: root, env: environment, shell: true, stdio: 'inherit' });
  if (result.status === 0) continue;
  console.error(`\ncheck: step "${step}" failed (exit ${result.status ?? 'signal'})`);
  process.exit(result.status ?? 1);
}
console.log('\ncheck: all steps passed');
