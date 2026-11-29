/**
The launch gate. Stays `true` until every Placeholder is replaced; set it to `false` at launch.
The build publishes it as `/build-info.json` (scripts/post-build/steps/build-info.ts), and the Site check then fails on any
Placeholder left on a Page.
*/
// eslint-disable-next-line unicorn/consistent-boolean-name -- the name is fixed by the spec
export const ALLOW_PLACEHOLDERS = true;
