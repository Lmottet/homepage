# PR preview URLs in GitHub Actions (Cloudflare Workers, assets-only)

Research for issue #6. Checked against primary sources on 2026-11-28. Every claim is tagged with a source from the list at the bottom.

## TL;DR

- **Cloudflare now advises against the approach the map assumes.** Its docs say: "Do not use Version URLs for branch or pull request testing", and they point to **Workers Previews** (`wrangler preview`) instead [CF-compare]. Version URLs from `wrangler versions upload --preview-alias` still work. Cloudflare now presents them as a way to test one version against production resources, not as a PR workflow.
- For an **assets-only** site, the isolation argument that drives Cloudflare's advice mostly doesn't apply, because there are no bindings to isolate. The real trade-offs:

  | | `wrangler versions upload --preview-alias pr-N` | `wrangler preview --name pr-N` |
  |---|---|---|
  | Status | stable [WS-upload] | **open beta** (command metadata) [WS-preview] |
  | Config needed | `preview_urls = true` | `preview_urls = true` **and** a `previews` block, which may be empty [WS-ensure] |
  | Stable per-PR URL | `https://pr-N-<worker>.<subdomain>.workers.dev` [CF-version-urls] | `https://pr-N-<worker>.<subdomain>.workers.dev` [CF-previews] |
  | Action output | `deployment-url` = **per-version** URL only. The alias URL is not exposed [WA-parse] | `preview-url`, `preview-deployment-url`, `preview-name`, `preview-id`, `preview-deployment-id` [WA-readme] |
  | Lifetime | Latest 1,000 aliases kept. The alias dies when its version is removed by retention (versions older than 30 days can be deleted) [CF-version-urls][CF-rollbacks] | 100 Previews per Worker (Free) / 500 (Paid), 100 deployments per Preview. Oldest is evicted [CF-previews] |
  | Cleanup | none possible or needed | `wrangler preview delete --name pr-N --skip-confirmation` on PR close [CF-examples] |
  | `noindex` | not documented | workers.dev Preview URLs send `X-Robots-Tag: noindex` [CF-previews] |
  | Min Wrangler | `--preview-alias` exists in 4.169.0 | **4.136.3** for the action (the docs say 4.135.0; see below) |

- **Recommendation:** use **`wrangler preview`**, because it is Cloudflare's documented PR workflow and its preview URLs get `noindex`. Run it with `pnpm exec wrangler` (or `npx`) and post the comment with `gh pr comment`. Don't pass `gitHubToken` to wrangler-action, because of the account-ID leak described below. If beta status is unacceptable, `versions upload --preview-alias` is a fine fallback for an assets-only site. The map decision ("`wrangler versions upload` on PRs") should be revisited either way.

## 1. How `versions upload` produces a preview URL

- Every version created by `wrangler deploy`, `wrangler versions upload` or a dashboard edit gets `https://<version-prefix>-<worker>.<subdomain>.workers.dev`. With an alias, it also gets `https://<alias>-<worker>.<subdomain>.workers.dev` [CF-version-urls].
- In the source, Wrangler computes `versionPreviewUrl = https://${versionId.slice(0,8)}${preview_url_suffix}`. It computes it only when the upload API returns `has_preview` **and** the Worker's subdomain reports `previews_enabled` [WS-vu]. It logs `Version Preview URL: …` and, with an alias, `Version Preview Alias URL: …` [WS-vu].
- **Enabling.** With no existing setting, Version URLs follow `workers_dev`: enabled when `workers_dev` is enabled, disabled when it isn't. `preview_urls = true|false` in the Wrangler config sets them explicitly. When omitted, "Wrangler does not change an existing Version URL setting" [CF-version-urls]. Disabling Version URLs also disables aliased URLs [CF-version-urls].
  - Production will serve `lionelmottet.dev`, which probably means `workers_dev = false`. **Set `preview_urls = true` explicitly.** Wrangler's own suggested Previews config uses exactly `workers_dev: false, preview_urls: true` [WS-preview-helpers].
  - The setting is applied when you deploy. The Worker must have been `wrangler deploy`ed with `preview_urls = true` before PR uploads get URLs (inferred from [WS-vu]: the URL depends on the server-side `previews_enabled`).
- **Aliases.** `--preview-alias <name>` [WS-upload]. Allowed characters: lowercase letters, digits and dashes, starting with a letter. `alias + "-" + worker-name` must be ≤ 63 characters. Aliases can only be created at upload time. Only the latest 1,000 are kept [CF-version-urls]. `pr-${{ github.event.pull_request.number }}` is valid. Wrangler can also auto-generate an alias from the branch when `WRANGLER_CI_GENERATE_PREVIEW_ALIAS=true` [WS-merge][WS-env]. An explicit name is more predictable.
- **Limitations** [CF-version-urls]:
  - No Version URLs for Workers that implement a Durable Object, or for Workers for Platforms.
  - workers.dev only, no custom domain.
  - No Workers Logs or `wrangler tail` on Version URLs.
  - Public by default. Cloudflare Access can protect them.
- **Assets-only Workers:** the docs don't say. Nothing in the source excludes them, but `has_preview` comes from the API response. **Unverified. Confirm on the first real PR.**

## 2. Workers Previews (`wrangler preview`)

- "Previews give each branch an isolated, production-like environment under the same Worker." Each Preview has its own vars, secrets, bindings and URL [CF-previews].
- Each Preview has two URLs:
  - **Preview URL** `<preview-name>-<worker>.<subdomain>.workers.dev` always serves the latest deployment.
  - **Deployment URL** `<deployment-id>-<worker>.<subdomain>.workers.dev` is immutable.
  - Custom-domain Previews are also possible [CF-previews].
- The command is `wrangler preview [--name] [--tag] [--message] [--json] [--var] [--secrets-file] [--worker-name] [--ignore-base-config]`. `--name` defaults to the git branch. Status is "open beta" [WS-preview].
- **The `previews` block is mandatory.** If the config has no `previews` key, `wrangler preview` exits with an error in `--json` mode or in CI. It never auto-writes the block non-interactively. "The block can be empty. Assets, compatibility settings, migrations, and placement stay at the top level" [WS-ensure]. Add `"previews": {}` to `wrangler.jsonc`.
- The Preview's workers.dev URL needs `preview_urls = true`. If no Preview URLs are active, Wrangler prints instructions to set it, then to run `wrangler deploy` from a clean production checkout [WS-preview-helpers].
- **Assets-only is supported.** The Preview build path takes "Compiled Worker code and modules, if this is not an assets-only build" [WS-preview-helpers], and the command passes `getAssetsOptions` [WS-preview].
- You don't need to deploy to production before the first Preview [CF-previews-start].
- **Version discrepancy.** The docs say "Wrangler 4.135.0 or later" [CF-previews-start]. wrangler-action says **4.136.3**, "which includes the Worker name in Preview artifacts" [WA-releases]. The action's output parser requires `worker_name` [WA-artifact]. Pin Wrangler ≥ 4.136.3. Current is 4.169.0 [WS-releases].

## 3. How wrangler-action exposes the URL

The action sets `WRANGLER_OUTPUT_FILE_DIRECTORY`, then reads the ND-JSON artifact [WA-parse][WS-env].

- **`versions upload`:** `deployment-url` = `preview_url`, the per-version URL [WA-parse]. Wrangler also writes `preview_alias_url` to the artifact [WS-vu], but the action's schema drops it [WA-artifact]. There is **no alias output**. To get the alias URL, you can:
  - (a) regex `steps.<id>.outputs.command-output` for `Version Preview Alias URL: (https://\S+)`, or
  - (b) build it from the fixed pattern `https://pr-N-<worker>.<subdomain>.workers.dev`, or
  - (c) skip the action and run Wrangler with `WRANGLER_OUTPUT_FILE_PATH=…`, then `jq`.

  Don't set `WRANGLER_OUTPUT_FILE_PATH` on the action step itself. It overrides the directory the action reads [WS-env], so parsing falls back to stdout, which gives `versions upload` nothing [WA-parse].
- **`preview`:** sets `preview-url`, `preview-deployment-url`, `preview-name`, `preview-id` and `preview-deployment-id`. `deployment-url` = `preview-url` [WA-readme][WA-action].
- **`gitHubToken` (public-repo caveat).** When given, the action creates a GitHub Deployment whose status `log_url` embeds `CLOUDFLARE_ACCOUNT_ID` (`https://dash.cloudflare.com/<account_id>/…`) [WA-github]. On a public repo, Deployments are publicly readable. The map rules out committing `account_id`, and this would publish it. **Omit `gitHubToken`.** The job summary does not include the account ID [WA-github].
- When `wranglerVersion` is omitted and Wrangler is already installed (for example after `pnpm install` with an exact devDependency), the action uses the installed copy [WA-readme]. This keeps the version pinned through the lockfile.

## 4. Permissions and posting the comment

- Workflow `permissions: { contents: read, pull-requests: write }`. This matches Cloudflare's own PR example [CF-examples]. Creating and updating an issue/PR comment accepts either Issues:write or Pull requests:write [GH-perms]. PR comments use the issue-comments endpoint [GH-comments].
- `deployments: write` is needed only with `gitHubToken` [WA-readme]. Skip it (see §3).
- Post with `gh pr comment "$PR" --body "…" --edit-last --create-if-none` to keep a single sticky comment. Cloudflare suggests exactly this [CF-examples]. No third-party comment action needs pinning.
- Cloudflare API token: "edit Workers Scripts" plus whatever resources the Preview uses. Store it as `CLOUDFLARE_API_TOKEN`, with `CLOUDFLARE_ACCOUNT_ID` as a secret too [CF-examples]. Passing the account ID as a secret keeps it out of the repo.

## 5. Skipping fork PRs and Dependabot cleanly

- Under `pull_request`, "secrets are not passed to the runner when a workflow is triggered from a forked repository", and `GITHUB_TOKEN` is read-only [GH-events].
- Guard the job as Cloudflare documents: `github.event.pull_request.head.repo.full_name == github.repository` [CF-examples].
- **Dependabot PRs pass that guard but still have no secrets.** "When a Dependabot event triggers a workflow, the only secrets available to the workflow are Dependabot secrets", and its `GITHUB_TOKEN` defaults to read-only [GH-dependabot]. Add `github.actor != 'dependabot[bot]'`, or the preview job fails on every Dependabot PR. The alternative is duplicating the Cloudflare token into Dependabot secrets, which is not recommended.
- The default `pull_request` types are `opened`, `synchronize` and `reopened`. Add `closed` for the cleanup job [GH-events].

## 6. `wrangler deploy` on main: rollback and history

- **Dashboard:** Workers & Pages → the Worker → **Deployments**. Use the ⋯ menu on a version → **Rollback** [CF-rollbacks].
- **CLI:**
  - `wrangler rollback [version-id] [--name] [-m "reason"] [-y]` [WS-rollback]
  - `wrangler deployments list`, `wrangler versions list`, `wrangler versions view <id>` [WS-tree]
- A rollback sends 100% of traffic to the selected version. You can roll back only to the latest 100 versions. Versions older than 30 days may be deleted by retention. Bound resources are not changed [CF-rollbacks].
- Static assets: pages loaded before a rollback may still request newer asset files. Check version skew [CF-rollbacks]. This matters little for a static site with hashed asset names.

## 7. pnpm store caching and pins

Two supported shapes:

- **`pnpm/setup` (pnpm v11+).** Installs pnpm and Node in one step, with `cache: true` and an automatic `pnpm install`. This is the pnpm docs' current CI example [PNPM-ci][PNPM-setup]. The pnpm version comes from `packageManager`/`devEngines.packageManager`. `runtime: node@24`, or `devEngines.runtime`, sets Node [PNPM-setup].
- **`pnpm/action-setup` + `actions/setup-node`.** Still supported for pnpm ≤ 12. Order: `pnpm/action-setup` first, then `setup-node` with `cache: pnpm` [PNPM-action-setup][SN-action].

Latest releases, resolved with `gh api repos/<o>/<r>/releases/latest` and `gh api repos/<o>/<r>/commits/<tag> --jq .sha` on 2026-11-28:

| Action | Tag | Published | Commit SHA |
|---|---|---|---|
| actions/checkout | v7.0.1 | 2026-07-20 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| pnpm/setup | v3.2.0 | 2026-11-12 | `731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1` |
| pnpm/action-setup | v6.1.1 | 2026-11-03 | `73e46992e05b19abd31f2f3c20e0e7370d762115` |
| actions/setup-node | v7.1.0 | 2026-10-08 | `949feb2413d6458794dcd2491c4babbbce0c15c1` |
| cloudflare/wrangler-action | v4.1.3 | 2026-09-24 | `953926a2e2182532811c01a25e53647d93bf07c0` (contains `dist/index.mjs`; v4.1.0/v4.1.1 were broken releases [WA-releases]) |

Other current versions:
- Wrangler 4.169.0 (2026-11-27). 4.165.0 (2026-11-18) is the newest release that has had about 10 days to settle [WS-releases].
- pnpm 12.24.0 (2026-11-26) and 11.29.0 (2026-11-22) [PNPM-releases].
- The exact pins belong to the tooling ticket.

## 8. Workflow sketch (recommended: Workers Previews)

`wrangler.jsonc` (relevant keys only):

```jsonc
{
  "name": "homepage",
  "compatibility_date": "…",
  "assets": { "directory": "./dist/client", "not_found_handling": "404-page" },
  "workers_dev": false,   // production served from lionelmottet.dev route/custom domain
  "preview_urls": true,   // required for *.workers.dev Version URLs AND Preview URLs
  "previews": {}          // required by `wrangler preview`, may be empty
}
```

`.github/workflows/preview.yml`:

```yaml
name: Preview
on:
  pull_request:
    types: [opened, synchronize, reopened, closed]

permissions:
  contents: read
  pull-requests: write

concurrency:
  group: preview-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  preview:
    if: >-
      github.event.action != 'closed' &&
      github.event.pull_request.head.repo.full_name == github.repository &&
      github.actor != 'dependabot[bot]'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: pnpm/setup@731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1 # v3.2.0
        with:
          runtime: node@24
          cache: true        # also runs `pnpm install`
      - run: pnpm build && pnpm verify
      - name: Deploy Preview
        id: preview
        uses: cloudflare/wrangler-action@953926a2e2182532811c01a25e53647d93bf07c0 # v4.1.3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          # no wranglerVersion: uses the exact-pinned devDependency (>= 4.136.3)
          # no gitHubToken: avoids a public GitHub Deployment whose log_url embeds the account ID
          command: preview --name pr-${{ github.event.pull_request.number }} --message "${{ github.event.pull_request.head.sha }}"
      - name: Comment Preview URL
        env:
          GH_TOKEN: ${{ github.token }}
          PR: ${{ github.event.pull_request.number }}
          URL: ${{ steps.preview.outputs.preview-url }}
          DEPLOY_URL: ${{ steps.preview.outputs.preview-deployment-url }}
        run: |
          gh pr comment "$PR" --edit-last --create-if-none \
            --body "Preview: $URL"$'\n'"This commit: $DEPLOY_URL"

  cleanup:
    if: >-
      github.event.action == 'closed' &&
      github.event.pull_request.head.repo.full_name == github.repository &&
      github.actor != 'dependabot[bot]'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: pnpm/setup@731dfb6463bbd11c11fd0ee11fe00ed0e36d48a1 # v3.2.0
        with: { runtime: node@24, cache: true }
      - run: pnpm exec wrangler preview delete --name pr-${{ github.event.pull_request.number }} --skip-confirmation
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

Notes on the sketch:
- `--message` with the head SHA is optional.
- The PR number is an integer, but pass untrusted event fields like titles and branch names through `env:` rather than inlining them into `run:`.
- The `--edit-last` match uses the last comment by the token's identity (github-actions[bot]).
- The `cleanup` job's `if` also skips Dependabot. A Dependabot PR closed after being edited by a human still has `github.actor` set to whoever closed it. That is harmless, because the delete just finds nothing.

**Fallback variant (`versions upload`).** Replace the Deploy step's command with `versions upload --preview-alias pr-${{ github.event.pull_request.number }}` and drop the `cleanup` job and the `previews` block. Take the alias URL from `command-output`:

```bash
ALIAS_URL=$(printf '%s' "$OUT" | grep -oE 'Version Preview Alias URL: https://[^ ]+' | cut -d' ' -f5)
# OUT: ${{ steps.preview.outputs.command-output }} via env:
```

**main (`deploy.yml`).** On `push` to `main`, run the same setup and build, then wrangler-action with `command: deploy`. `deployment-url` comes from the deploy artifact `targets[0]` [WA-parse]. Rollback is per §6.

## Open / unverified

- Whether `has_preview` is true, so that a Version URL is emitted, for an assets-only Worker. Not stated in docs; confirm on the first PR. Previews explicitly support assets-only builds.
- Whether `previews_enabled` takes effect only after a production `wrangler deploy` carrying `preview_urls = true`. That is the likely reading of [WS-vu]/[WS-preview-helpers]. Plan one production deploy before the first PR preview.
- Workers Previews is open beta. Its docs pages don't state pricing, beyond the per-plan limits.

## Sources

- [CF-version-urls] https://developers.cloudflare.com/workers/configuration/previews/ (now titled "Version URLs")
- [CF-previews] https://developers.cloudflare.com/workers/previews/
- [CF-previews-start] https://developers.cloudflare.com/workers/previews/get-started/
- [CF-compare] https://developers.cloudflare.com/workers/previews/compare-workflows/
- [CF-examples] https://developers.cloudflare.com/workers/previews/examples/#delete-closed-pull-request-previews
- [CF-rollbacks] https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/
- [WA-readme] https://github.com/cloudflare/wrangler-action/blob/v4.1.3/README.md
- [WA-action] https://github.com/cloudflare/wrangler-action/blob/v4.1.3/action.yml
- [WA-parse] https://github.com/cloudflare/wrangler-action/blob/v4.1.3/src/commandOutputParsing.ts
- [WA-artifact] https://github.com/cloudflare/wrangler-action/blob/v4.1.3/src/wranglerArtifactManager.ts
- [WA-github] https://github.com/cloudflare/wrangler-action/blob/v4.1.3/src/service/github.ts
- [WA-releases] https://github.com/cloudflare/wrangler-action/releases (v4.1.0 to v4.1.3)
- [WS-upload] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/versions/upload.ts
- [WS-vu] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/deploy-helpers/src/deploy/versions-upload.ts
- [WS-merge] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/deployment-bundle/merge-config-args.ts and `packages/deploy-helpers/src/deploy/helpers/preview-alias.ts`
- [WS-env] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/workers-utils/src/environment-variables/misc-variables.ts
- [WS-preview] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/preview/preview.ts
- [WS-ensure] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/preview/ensure-config.ts
- [WS-preview-helpers] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/deploy-helpers/src/preview/preview.ts
- [WS-rollback] https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/versions/rollback/index.ts
- [WS-tree] `packages/wrangler/src/versions/{list,view}.ts`, `packages/wrangler/src/versions/deployments/list.ts` at `wrangler@4.169.0`
- [WS-releases] https://github.com/cloudflare/workers-sdk/releases
- [GH-events] https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request
- [GH-dependabot] https://docs.github.com/en/code-security/dependabot/troubleshooting-dependabot/troubleshooting-dependabot-on-github-actions
- [GH-perms] https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
- [GH-comments] https://docs.github.com/en/rest/issues/comments
- [PNPM-ci] https://pnpm.io/continuous-integration
- [PNPM-setup] https://github.com/pnpm/setup/blob/v3.2.0/action.yml
- [PNPM-action-setup] https://github.com/pnpm/action-setup/blob/v6.1.1/README.md
- [SN-action] https://github.com/actions/setup-node/blob/v7.1.0/action.yml
- [PNPM-releases] https://github.com/pnpm/pnpm/releases
