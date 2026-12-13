# New Nx Repository

<a href="https://nx.dev" target="_blank" rel="noreferrer"><img alt="Nx logo" src="https://raw.githubusercontent.com/nrwl/nx/master/images/nx-logo.png" width="45"></a>

✨ Your new, shiny [Nx workspace](https://nx.dev) is ready ✨.

[Learn more about this workspace setup and its capabilities](https://nx.dev/docs/technologies/typescript/introduction?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or run `npx nx graph` to visually explore what was created. Now, let's get you up to speed!

🚀 If you haven't connected to Nx Cloud yet, [complete your setup here](https://cloud.nx.app/get-started). Get faster builds with remote caching, distributed task execution, and self-healing CI. [See how your workspace can benefit](#nx-cloud).

## Docs

- [How the systems connect](docs/setup/systems.md): Clerk, Convex, Cloudflare and GitHub, the dev and prod environments, and where every key lives.
- [How deployments work](docs/setup/deployment.md): from pull request to the live site, rollbacks and troubleshooting.

## Package management (pnpm workspaces + catalog)

This repo uses [pnpm](https://pnpm.io) (version pinned via `packageManager` in `package.json`) with:

- **Workspaces** — projects live in `apps/*` and `packages/*` (see `pnpm-workspace.yaml`).
- **Catalog** — every dependency version is declared once in the `catalog:` section of `pnpm-workspace.yaml`
  and referenced from `package.json` files as `"<dep>": "catalog:"`. `catalogMode: strict` means
  `pnpm add <dep>` records new versions in the catalog automatically.

```sh
pnpm install                 # install everything
pnpm add -D <dep> -w         # add a root dev dependency (goes through the catalog)
pnpm add <dep> --filter <pkg> # add a dependency to a single workspace package
```

## AI coding agents

`AGENTS.md` is the single, tool-agnostic instruction file for every coding agent. The Nx-managed block inside it comes from `nx configure-ai-agents`. Each agent also gets the [Nx agent skills](https://github.com/nrwl/nx-ai-agents-config) and the Nx MCP server:

| Agent          | Instructions                                           | Skills + MCP                                                                                       |
| -------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Claude Code    | `AGENTS.md` (read natively when no `CLAUDE.md` exists) | Nx plugin enabled in `.claude/settings.json`                                                       |
| Codex          | `AGENTS.md`                                            | `.agents/skills/`, `.codex/config.toml`                                                            |
| Cursor         | `AGENTS.md`                                            | `.agents/skills/`, `.cursor/agents/`, Nx Console extension for MCP                                 |
| Gemini CLI     | `AGENTS.md` (via `contextFileName`)                    | `.agents/skills/`, `.gemini/settings.json`                                                         |
| OpenCode       | `AGENTS.md`                                            | `.opencode/skills/`, `opencode.json`                                                               |
| GitHub Copilot | `AGENTS.md`                                            | Not set up yet: Nx installs it through the VS Code CLI (`nx configure-ai-agents --agents copilot`) |

Put project-specific agent guidance in `AGENTS.md`, outside the `<!-- nx configuration -->` and `<!-- ponytail -->` markers. Do not add a `CLAUDE.md`: Claude Code reads `AGENTS.md` only when no `CLAUDE.md` exists. `nx configure-ai-agents` recreates `CLAUDE.md` for Claude Code, so delete it after re-running that command. For the same reason, `--check` always lists Claude Code as "update available".

### Ponytail

Every agent follows [Ponytail](https://github.com/DietrichGebert/ponytail): the smallest complete change, reuse before writing, never cut validation, security or accessibility. Its ruleset is vendored into `AGENTS.md` between the `<!-- ponytail -->` markers, so every agent above picks it up with no install. To update it, replace that block with the upstream [`AGENTS.md`](https://github.com/DietrichGebert/ponytail/blob/main/AGENTS.md) and bump the version in its header comment.

The `/ponytail-review` and `/ponytail-audit` commands need the per-user plugin (see [Ponytail's INSTALL.md](https://github.com/DietrichGebert/ponytail/blob/main/INSTALL.md)). Automated PR review is not set up yet.

## Formatting and linting ([Oxc](https://oxc.rs))

- **Formatter:** [oxfmt](https://oxc.rs/docs/guide/usage/formatter/quickstart), configured in `.oxfmtrc.json`
- **Linter:** [oxlint](https://oxc.rs/docs/guide/usage/linter/quickstart), configured in `.oxlintrc.json`

```sh
pnpm fmt         # format the repo
pnpm fmt:check   # check formatting (CI)
pnpm lint:fix    # apply safe lint fixes across the repo
```

Linting runs per project through Nx (see [Run tasks](#run-tasks)).

Install the [Oxc VS Code extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) for in-editor support.

## Generate a library

```sh
npx nx g @nx/js:lib packages/pkg1 --publishable --importPath=@my-org/pkg1
```

## Run tasks

Workspace scripts run `build`, `lint` and `test` for every project that has that target:

| Script                                                    | What it runs                                      |
| --------------------------------------------------------- | ------------------------------------------------- |
| `pnpm build` / `pnpm lint` / `pnpm test`                  | All projects, reusing the Nx cache                |
| `pnpm build:no-cache` / `lint:no-cache` / `test:no-cache` | All projects, skipping the Nx cache (full run)    |
| `pnpm build:affected` / `lint:affected` / `test:affected` | Only projects affected by your changes vs. `main` |

To run any task with Nx use:

```sh
npx nx run <project-name>:<target>
```

These targets are either [inferred automatically](https://nx.dev/docs/concepts/inferred-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) or defined in the `project.json` or `package.json` files.

[More about running tasks in the docs &raquo;](https://nx.dev/docs/features/run-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Versioning and releasing

To version and release the library use

```
npx nx release
```

Pass `--dry-run` to see what would happen without actually releasing the library.

[Learn more about Nx release &raquo;](https://nx.dev/docs/features/manage-releases?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Keep TypeScript project references up to date

Nx automatically updates TypeScript [project references](https://www.typescriptlang.org/docs/handbook/project-references.html) in `tsconfig.json` files to ensure they remain accurate based on your project dependencies (`import` or `require` statements). This sync is automatically done when running tasks such as `build` or `typecheck`, which require updated references to function correctly.

To manually trigger the process to sync the project graph dependencies information to the TypeScript project references, run the following command:

```sh
npx nx sync
```

You can enforce that the TypeScript project references are always in the correct state when running in CI by adding a step to your CI job configuration that runs the following command:

```sh
npx nx sync:check
```

[Learn more about nx sync](https://nx.dev/reference/nx-commands#sync)

## Nx Cloud

Nx Cloud ensures a [fast and scalable CI](https://nx.dev/nx-cloud?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects) pipeline. It includes features such as:

- [Remote caching](https://nx.dev/docs/features/ci-features/remote-cache?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task distribution across multiple machines](https://nx.dev/docs/features/ci-features/distribute-task-execution?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Automated e2e test splitting](https://nx.dev/docs/features/ci-features/split-e2e-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)
- [Task flakiness detection and rerunning](https://nx.dev/docs/features/ci-features/flaky-tasks?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

### Set up CI (non-Github Actions CI)

**Note:** This is only required if your CI provider is not GitHub Actions.

Use the following command to configure a CI workflow for your workspace:

```sh
npx nx g ci-workflow
```

[Learn more about Nx on CI](https://nx.dev/docs/features/ci-features?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## Install Nx Console

Nx Console is an editor extension that enriches your developer experience. It lets you run tasks, generate code, and improves code autocompletion in your IDE. It is available for VSCode and IntelliJ.

[Install Nx Console &raquo;](https://nx.dev/docs/getting-started/editor-setup?utm_source=nx_project&utm_medium=readme&utm_campaign=nx_projects)

## 🔗 Learn More

- [Nx Documentation](https://nx.dev/docs)
- [Crafting Your Workspace Tutorial](https://nx.dev/docs/getting-started/tutorials/crafting-your-workspace)
- [Module Boundaries](https://nx.dev/docs/features/enforce-module-boundaries)
- [Releasing Packages](https://nx.dev/docs/features/manage-releases)
- [Nx Plugins](https://nx.dev/docs/concepts/nx-plugins)
- [Nx Cloud](https://nx.dev/nx-cloud)

## 💬 Community

Join the Nx community:

- [Discord](https://go.nx.dev/community)
- [X (Twitter)](https://twitter.com/nxdevtools)
- [LinkedIn](https://www.linkedin.com/company/nrwl)
- [YouTube](https://www.youtube.com/@nxdevtools)
- [Blog](https://nx.dev/blog)
