// Fixed expectations shared by several Site check modules. Written out by hand on purpose: never import them from `src/`,
// so a mistake there cannot hide here.

/** The production origin (ADR 0001). The `head` check asserts the configured Site URL equals it. */
export const SITE = 'https://lionelmottet.dev';
