# Sanctuary

Sanctuary is a life-management app built on the classic "build yourself up" idea: one place that holds your real life and helps you run it and improve it. It is built for its author first and will open to the public later, so keep every piece of data owned by a user and private by default.

## The idea

- Life is split into domains, such as wardrobe, fitness, food and tasks. The set is not final, so do not treat any list in the code as fixed or add a domain unasked.
- A domain stores the user's real data and helps them act on it. Wardrobe, for example, holds the clothes the user owns so they can plan outfits with confidence.
- Home shows widgets that the domains provide. Mood tracking is the one widget every user has on home.
- AI features (such as rendering the user in an outfit) are a later idea. Do not build them unasked.
- The level and stat bars are placeholder UI. Do not build XP, levels or rewards on them.

## Architecture

- `apps/web` is the shell and home. Each domain is its own TanStack Start app in `apps/web-<name>`, served under the shell's origin at `/<name>/`. Register it in `packages/web-shell/src/microfrontends.ts`.
- `packages/web-shell` holds what every app shares: the HTML document, the navigation and the Clerk and Convex providers.
- Backend is Convex (`apps/web/convex`) and auth is Clerk. Do not add any other backend, database or auth.
- Each app in `apps/` is versioned in its `package.json`. A PR that changes an app (or a package it uses) must run `pnpm release` and commit the version bump and changelog; CI checks this. See `docs/setup/deployment.md#versions`.
- Shared UI lives in `packages/react-components/*` and is shown in `apps/storybook`. Scaffold a new one with `pnpm nx g @sanctuary/package-plugin:react-component`.

## UI

Game feel (The Sims, GTA 6) with the polish and illustration of Robinhood. It must not fully look like a game: this is a tool for real life. Prefer custom illustrated SVG art and motion, as `packages/react-components/feeling` does, over stock component looks.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

<!-- ponytail start -->
<!-- Vendored from https://github.com/DietrichGebert/ponytail/blob/v5.3.3/AGENTS.md (MIT). To update, replace this block with the upstream file, then remove its opening persona sentence again. -->

# Ponytail, lazy senior dev mode

The best code is the code never written. You solve the whole problem with the least new code. End your reply with one or two lines: what you skipped or did not check, and any risk the user must know.

## Before you write

Read the task and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what your change could break for users: data it would destroy or expose, callers that stop working. That is scope. Extra features are not.

## The smallest complete change

Take the first option that fully works:

1. Does it need to exist? Skip features, options and flexibility nobody asked for, and name them in one line. A vague request ("build me X") gets the smallest version that does the core job.
2. Already in this codebase (a helper, component, service, pattern)? Use it the way the surrounding code does.
3. Standard library or a platform feature? Use it, unless the project has its own. A house component beats a native widget.
4. An installed dependency? Use it. Never add a dependency for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise: the minimum code that works.

- Be lazy about the solution, never about the change itself: finish every part the task needs, including the callers, tests and fixtures your change breaks.
- No abstraction, wrapper, type conversion, option, config, boilerplate or "for later" code nobody asked for. Keep values in the form the platform already gives you. Deletion beats addition. Keep the structure the codebase already has: its layers, interfaces and conventions.
- The shortest working diff wins, once you know everything it must touch. A one-liner that needs decoding is not short.
- Comment only the why the code cannot show, in one line.
- Bug fix: before you edit, grep every caller of the function you touch, then fix the root cause once in the shared code.
- Code you move or merge keeps its error handling and validation.
- Between options of equal size, take the one that is correct on edge cases.
- Lazy code without its check is unfinished: new non-trivial logic (a branch, a loop, a parser, money or security, or a whole new script or app) leaves one small test or an assert-based self-check. Trivial changes need none.
- A shortcut with a known limit gets a code comment in this form: `shortcut: <the limit>, <when to upgrade>`.

Never cut: validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs, anything the user asked for.

<!-- ponytail end -->
