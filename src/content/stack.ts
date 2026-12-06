// The stack: what the owner works with, grouped in categories. Shown as a grid of cards on the About Page and read by
// machine-readable outputs, in file order. Every entry stays a Placeholder until the owner writes it.
import { type Localized, type Placeholder } from './types.ts';

export interface StackCategory {
  label: Localized<string>;
  /** Tech names, invariant across Locales, in file order. */
  items: readonly (string | Placeholder)[];
}

export const stack = [
  { label: { en: 'Languages', fr: 'Langages' }, items: ['TypeScript', 'C#', 'Java'] },
  {
    label: { en: 'Web and mobile', fr: 'Web et mobile' },
    items: ['React', 'React Native', 'Expo', 'Next.js', 'Vite', 'TanStack Router', 'Mantine'],
  },
  { label: { en: 'Back end', fr: 'Back-end' }, items: ['.NET', 'Entity Framework', 'Spring Boot', 'Flowable'] },
  { label: { en: 'Tooling', fr: 'Outillage' }, items: ['ESLint', 'Prettier', 'webpack'] },
  { label: { en: 'DevOps and infrastructure', fr: 'DevOps et infrastructure' }, items: ['GitHub Actions', 'Terraform', 'Azure'] },
  { label: { en: 'AI', fr: 'IA' }, items: ['Claude Code', 'GitHub Copilot'] },
] satisfies StackCategory[];
