# How deployments work

Every pull request merged into `main` goes live on its own: no buttons, no manual steps. This page follows a change from your editor to the live site, and covers what to do when something goes wrong.

For what the services are and how they trust each other, see [systems.md](./systems.md).

## The short version

- **Your laptop is development.** `pnpm nx dev` runs everything locally against the Convex **dev** deployment. Nothing you do there touches the live site.
- **Pull requests are only checked.** CI lints, tests, type-checks and builds them, and checks that every app they change has a new version. Nothing deploys.
- **Merging to `main` deploys production.** CI checks `main` again, then deploys only the apps the merge changed to Cloudflare Workers, plus Convex **prod** when the backend could be affected.

## The journey of a change

```mermaid
flowchart TB
  edit["Edit locally<br/>pnpm nx dev"] --> pr["Open a PR"]
  pr --> check["CI: merge-validation<br/>lint · test · typecheck · build"]
  check --> review["Review"]
  review --> merge["Merge to main"]
  merge --> check2["CI on main:<br/>merge-validation again"]
  check2 --> deploy["CI: deploy<br/>affected apps only"]
  deploy --> live(["Live on Cloudflare"])
```

Both jobs live in `.github/workflows/ci.yml`. The deploy job only runs on `main`, and only after `merge-validation` passes on that same commit.

## When does each environment get deployed?

| Environment        | Gets updated when                              | By                                                 |
| ------------------ | ---------------------------------------------- | -------------------------------------------------- |
| Convex **dev**     | You save a file while `pnpm nx dev` is running | `convex dev`, on your laptop                       |
| Local app          | You save a file                                | Vite, on your laptop                               |
| Convex **prod**    | A merge to `main` affects `apps/web`           | `convex deploy`, in CI                             |
| Cloudflare Workers | A merge to `main` affects that app             | `wrangler deploy`, in CI                           |
| Storybook          | Every push to `main`                           | `.github/workflows/storybook.yml`, to GitHub Pages |

There are no preview deployments for pull requests yet.

## What gets deployed for a given change

CI uses Nx's **affected** command: it compares the commit with the last `main` commit that passed CI, and deploys only the apps that could have changed.

| You changed                                             | What deploys                                      |
| ------------------------------------------------------- | ------------------------------------------------- |
| Something in `apps/web-food`                            | The `food` Worker                                 |
| Something in `apps/web` (pages, or `convex/` functions) | Convex prod, then the `web` Worker                |
| A shared package, like `packages/web-shell`             | Every app that uses it, which is usually all five |
| Only docs or CI config                                  | Nothing, unless an app depends on it              |

## Versions

Every app in `apps/` has its own version, in the `version` field of its `package.json`, with its history in a `CHANGELOG.md` next to it. Versions follow [semver](https://semver.org): **patch** for fixes, **minor** for new features, **major** for big or breaking changes.

**In every pull request that changes an app**, run this once before you merge:

```sh
pnpm release                                    # asks which bump each changed app gets, and for a changelog line
pnpm release minor -m "Plan outfits by weather" # or answer up front
```

It uses Nx [version plans](https://nx.dev/recipes/nx-release/file-based-versioning-version-plans): it writes a plan for every app the branch changes, then applies it straight away, so the pull request ends up with the new `package.json` versions and changelog entries. Commit those. Running it a second time bumps again.

"Changes an app" means the same **affected** set that deploys, so editing a shared package like `packages/web-shell` bumps all five apps. CI fails a pull request when an affected app still has the version it has on `main`.

**To see what's live**, press **Ctrl+Alt+D** on the site. The TanStack devtools open on a **Versions** tab listing each app's version. Each app reports its own (it serves `/<app>/version.json`), so the list shows what each Worker is actually running, even when only some apps were redeployed. The devtools are hidden until you press the shortcut, but they ship to everyone: don't put anything secret in them.

## Inside the deploy job

```mermaid
flowchart TB
  start(["main passed validation"]) --> setup["Install dependencies<br/>work out which apps changed"]
  setup --> secrets["Write the Clerk secret to a temporary file"]
  secrets --> mfe["Deploy changed section apps<br/>wardrobe · fitness · tasks · food"]
  mfe --> webq{"web changed?"}
  webq -- "no" --> done(["Done"])
  webq -- "yes" --> convex["convex deploy:<br/>push functions + schema to prod"]
  convex --> build["Build web against the prod database"]
  build --> wrangler["wrangler deploy: upload the web Worker"]
  wrangler --> done
```

Each app's `deploy` target lives in its `project.json`. It builds the app for Cloudflare (Nitro's `cloudflare_module` preset) and uploads it with `wrangler deploy`. Each app's Worker name is in its `wrangler.json`.

**Why the section apps go first:** the `web` Worker links to the other four (service bindings). Cloudflare won't accept a link to a Worker that doesn't exist yet, so those Workers have to be there first.

## How a request finds the right app

In production, one address serves all five apps:

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as web Worker
  participant F as food Worker

  B->>W: GET /
  W-->>B: Home page

  B->>W: GET /food/
  Note over W: Path starts with /food/,<br/>so hand it over
  W->>F: Same request, via service binding
  F-->>W: Food page
  W-->>B: Food page
```

The forwarding lives in `apps/web/src/microfrontends.server.ts`, and the list of sections in `packages/web-shell/src/microfrontends.ts`. A service binding is a direct link between two Workers inside Cloudflare, so the hop is fast and never goes over the public internet.

On your laptop the Vite dev server does the same job: it proxies `/food/` to the food app on its own port. Two tests keep the setups in step: one checks that `apps/web/wrangler.json` has a binding for every section, the other that the forwarding matches the right paths.

## Ordering and safety

- **One run at a time.** CI runs on `main` queue in push order, so an older commit can never deploy over a newer one. If several pushes queue up, GitHub skips the ones in the middle, and the newest run still deploys their changes.
- **The run after a failed one deploys everything.** A failed run may have deployed part of a change, for example Convex but not the `web` Worker. If the next commit reverts that change, "affected" (measured from the last run that **passed**) would see nothing to deploy and leave the half-deployed change live. So after any failed run on `main`, the next run deploys every app, as a manual run does.
- **Secrets stay out of the logs.** GitHub masks them, and the Clerk secret is written to a temporary file that only exists for the run.

## Deploying by hand

**Actions → CI → Run workflow** on `main` deploys every app, not just the changed ones. Use it for:

- The very first deploy.
- Re-deploying everything after changing a secret in GitHub.
- Getting back on track after a failed run without waiting for the next merge.

## Rolling back

| What went wrong             | What to do                                                                                                                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A page is broken            | Revert the PR on GitHub and merge the revert. CI deploys the old code. For an instant fix, go to Cloudflare → Workers & Pages → the Worker → Deployments and roll back to the previous version. |
| A Convex function is broken | Revert the PR and merge. CI pushes the old functions back to prod.                                                                                                                              |
| Data is wrong               | Rolling back code doesn't change data. Restore from a Convex backup, or fix it with a mutation.                                                                                                 |

Rolling back a Worker in Cloudflare doesn't roll back Convex. If a change touched both, revert the PR instead, so the two stay matched.

## When something fails

| Symptom                                                           | Likely cause                                                                                                                              |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy job: authentication error from Cloudflare                  | The Cloudflare token expired or lost its Workers permission.                                                                              |
| Deploy job: `convex deploy` fails on permissions                  | The Convex deploy key is wrong or revoked, or it belongs to dev instead of prod.                                                          |
| Deploy job: Convex complains about a missing environment variable | Convex prod is missing the Clerk issuer or webhook secret. See [systems.md](./systems.md#in-convex-per-deployment-environment-variables). |
| `web` deploy: binding to a Worker that doesn't exist              | A section app never deployed. Run the workflow by hand.                                                                                   |
| Live site: you can sign in, but no data loads                     | Convex prod's Clerk issuer is missing or wrong.                                                                                           |
| A section page shows the wrong data, or an empty account          | The `VITE_CONVEX_URL` GitHub secret points at dev instead of prod.                                                                        |
| PR check: "This app changed but its version did not"              | Run `pnpm release` and commit the result.                                                                                                 |
| Live site: "Missing secretKey" error                              | The Clerk secret didn't reach that Worker. Check the GitHub secret, then run the workflow by hand.                                        |

## Not set up yet

- **Preview deployments** for pull requests.
- **A custom domain**, and with it the move to a Clerk production instance. See [systems.md](./systems.md#moving-to-a-custom-domain).
