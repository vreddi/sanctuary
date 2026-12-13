# How Sanctuary's systems connect

Sanctuary leans on four outside services. Each one does a single job, and they trust each other through a handful of keys. This page explains who does what, how the pieces talk, and where every key lives, so you always know what to change and where.

For how code gets from a pull request to the live site, see [deployment.md](./deployment.md).

> This page never contains key values, account IDs or deployment names. It only says what kind of key exists and where it is kept.

## The four services

| Service                | Its job                                                        | Think of it as                                    |
| ---------------------- | -------------------------------------------------------------- | ------------------------------------------------- |
| **Clerk**              | Sign-up, sign-in and user accounts                             | The front desk that checks IDs                    |
| **Convex**             | The database plus the backend functions that read and write it | The filing cabinet and the clerk who files things |
| **Cloudflare Workers** | Serves the web pages to browsers                               | The building the app lives in                     |
| **GitHub Actions**     | Checks every change and deploys `main`                         | The inspector who signs off and moves things in   |

## The big picture

This is the live site. Your laptop isn't involved at all.

```mermaid
flowchart LR
  user(["Browser"])

  subgraph cf["Cloudflare Workers"]
    web["web<br/>home, sign-in, dock"]
    mfe["wardrobe · fitness<br/>tasks · food"]
    web -- "/food/* etc.<br/>service binding" --> mfe
  end

  clerk["Clerk<br/>accounts"]
  convex[("Convex prod<br/>database + functions")]

  user -- "pages" --> web
  user -- "signs in" --> clerk
  user -- "reads and writes data<br/>with a Clerk token" --> convex
  clerk -- "webhook:<br/>user created, updated, deleted" --> convex
```

A few things worth noticing:

- **The browser talks to Convex directly.** The Cloudflare Workers hand out pages; they don't sit in the middle of your data.
- **Every app shares one address.** The `web` Worker owns the address, and forwards `/wardrobe/`, `/fitness/`, `/tasks/` and `/food/` to the Worker that owns each section.
- **Clerk and Convex never share a password.** Convex checks that a token was signed by Clerk, and Clerk signs its webhook calls so Convex can tell they're real.

## Two worlds: your laptop and the live site

There are two separate copies of the backend. They never share data.

```mermaid
flowchart TB
  subgraph dev["Development: your laptop"]
    direction LR
    vite["localhost:3000<br/>(Vite dev server)"]
    cdev[("Convex dev<br/>deployment")]
    vite --> cdev
  end

  subgraph prod["Production: the live site"]
    direction LR
    workers["Cloudflare Workers<br/>(*.workers.dev)"]
    cprod[("Convex prod<br/>deployment")]
    workers --> cprod
  end

  clerk["Clerk<br/>development instance<br/>(one, shared)"]
  clerk -- "webhook 1" --> cdev
  clerk -- "webhook 2" --> cprod
  vite -. "sign-in" .-> clerk
  workers -. "sign-in" .-> clerk
```

|                         | Development                                           | Production                               |
| ----------------------- | ----------------------------------------------------- | ---------------------------------------- |
| Where the app runs      | Your laptop, through `pnpm nx dev`                    | Cloudflare Workers                       |
| Convex deployment       | The project's **dev** deployment                      | The project's **prod** deployment        |
| Who updates the backend | `convex dev`, every time you save a file              | GitHub Actions, on every merge to `main` |
| Where its settings live | `apps/web/.env.local` (copied into each `apps/web-*`) | GitHub repository secrets                |
| Clerk                   | The shared development instance                       | The same shared development instance     |
| Data                    | Test data you make locally                            | Real data                                |

### Why both worlds share one Clerk instance

Clerk has two kinds of instance: **development** and **production**. A production instance only works on a domain you own, and the live site is still on a `workers.dev` address. So for now one Clerk development instance serves both worlds. That means:

- You use the same accounts locally and on the live site.
- Clerk has **two webhook endpoints**, one pointing at each Convex deployment, because each Convex deployment keeps its own `users` table.
- Clerk shows a small "development mode" badge on the live site.

When Sanctuary gets its own domain, production moves to a Clerk production instance. See [Moving to a custom domain](#moving-to-a-custom-domain).

## Signing in: how Clerk and Convex trust each other

```mermaid
sequenceDiagram
  autonumber
  actor U as You
  participant B as Browser
  participant C as Clerk
  participant X as Convex

  U->>B: Sign in
  B->>C: Your sign-in method
  C-->>B: Session
  B->>C: "Give me a token for Convex"
  C-->>B: Short-lived token signed by Clerk
  B->>X: Query or mutation + token
  X->>X: Was it signed by our Clerk issuer?
  X-->>B: Data for this user only
```

Convex knows which Clerk to trust through one setting on each Convex deployment: the **issuer domain** (Clerk's Frontend API address). The token is requested for the audience `convex`, which `apps/web/convex/auth.config.ts` expects. If the issuer is missing or wrong, sign-in still looks fine, but every Convex call is rejected as signed out.

## Keeping users in sync

Users reach Convex's `users` table by two routes, so one can fill in if the other misses:

```mermaid
flowchart LR
  clerk["Clerk"]
  app["The app,<br/>right after sign-in"]
  users[("Convex<br/>users table")]

  app -- "users.store mutation<br/>(you, now)" --> users
  clerk -- "webhook<br/>(any change, any time)" --> users
```

- **On sign-in**, the home page calls `users.store`, which saves you if you're not in the table yet.
- **The webhook** covers everything else: a name changed in Clerk's account page, or an account deleted. Clerk signs each call with a **webhook signing secret**, and Convex rejects anything without a valid signature.

## Where every key lives

Each row is a setting. Nothing here is a value: the actual values live only in the places listed.

**Public** values end up in the browser by design, so leaking them is harmless. **Secret** values must never be committed, pasted or logged.

### On your laptop: `apps/web/.env.local`

Git ignores this file. Each `apps/web-*` app has its own copy with the same Clerk and Convex values.

| Setting                      | Kind       | Used for                                                                       |
| ---------------------------- | ---------- | ------------------------------------------------------------------------------ |
| `CONVEX_DEPLOYMENT`          | Public     | Tells `convex dev` which dev deployment to push to. Written by the Convex CLI. |
| `VITE_CONVEX_URL`            | Public     | The dev database address the app connects to.                                  |
| `VITE_CONVEX_SITE_URL`       | Public     | The dev deployment's HTTP address. Nothing in the app reads it today.          |
| `VITE_CLERK_PUBLISHABLE_KEY` | Public     | Lets the browser talk to Clerk.                                                |
| `CLERK_SECRET_KEY`           | **Secret** | Lets the app's server check sessions with Clerk.                               |

Never put production values here, and especially not the Convex deploy key. The Convex CLI would use it ahead of your dev deployment, and `pnpm nx dev` would push your work-in-progress functions to the live database.

### In Convex: per-deployment environment variables

Set in the Convex dashboard (or `pnpm --dir apps/web exec convex env set …`, with `--prod` for production). Both are declared as required in `apps/web/convex/convex.config.ts`, so every deployment needs both.

| Setting                        | Kind       | Dev deployment              | Prod deployment                             |
| ------------------------------ | ---------- | --------------------------- | ------------------------------------------- |
| `CLERK_JWT_ISSUER_DOMAIN`      | Public     | The Clerk instance's issuer | The same issuer (one shared Clerk instance) |
| `CLERK_WEBHOOK_SIGNING_SECRET` | **Secret** | Secret of Clerk webhook 1   | Secret of Clerk webhook 2 (**different**)   |

### In GitHub: repository secrets

Settings → Secrets and variables → Actions → **Repository secrets**. Only the deploy job reads these, and only on `main`.

| Setting                      | Kind       | Used for                                                                                                                |
| ---------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`       | **Secret** | Lets CI upload Workers. Limited to Workers permissions.                                                                 |
| `CLOUDFLARE_ACCOUNT_ID`      | Private    | Which Cloudflare account to deploy into. Not a password, but no need to share it.                                       |
| `CONVEX_DEPLOY_KEY`          | **Secret** | Lets CI push functions to the **prod** deployment. Only has deploy permission.                                          |
| `CLERK_SECRET_KEY`           | **Secret** | Uploaded to every Worker on each deploy, for server-side session checks.                                                |
| `VITE_CLERK_PUBLISHABLE_KEY` | Public     | Baked into the production build. Stored as a secret only for convenience.                                               |
| `VITE_CONVEX_URL`            | Public     | The **prod** database address the four section apps are built with. The `web` app gets it from `convex deploy` instead. |

### In Cloudflare: Worker secrets

Each of the five Workers holds one secret, the Clerk secret key. You never set it by hand: CI uploads it from GitHub on every deploy, so GitHub is the source of truth. Change it in GitHub, then run CI by hand on `main` (Actions → CI → Run workflow) so every Worker picks it up. A normal merge only redeploys the apps it changed.

### In Clerk

| Setting                        | Kind                            | Notes                                         |
| ------------------------------ | ------------------------------- | --------------------------------------------- |
| Publishable key and secret key | Public / **Secret**             | The pair copied into `.env.local` and GitHub. |
| Webhook 1 → Convex **dev**     | **Secret** (its signing secret) | Lives in Convex dev.                          |
| Webhook 2 → Convex **prod**    | **Secret** (its signing secret) | Lives in Convex prod.                         |

Webhook endpoints point at a deployment's `.convex.site` address plus `/clerk-users-webhook`. HTTP routes live on `.site`; the database address is `.convex.cloud`.

### Logins on your machine

Not keys in a file, but they grant access too:

- **Convex CLI.** You're logged in, which is how `convex dev` and `convex env` work. The login lives in your user folder, not the repo.
- **GitHub CLI** (`gh`), for pull requests.
- **Wrangler** (Cloudflare CLI) isn't needed: CI deploys. Run `pnpm exec wrangler login` only if you ever want to deploy by hand.

## Which keys travel where

```mermaid
flowchart TB
  subgraph gh["GitHub repository secrets"]
    direction LR
    s1["Cloudflare token + account"]
    s2["Convex deploy key"]
    s3["Clerk secret key"]
    s4["Public build values"]
  end

  ci["Deploy job"]
  gh --> ci

  ci -- "token + account" --> cfw["Cloudflare<br/>(upload Workers)"]
  ci -- "deploy key" --> cvx[("Convex prod<br/>(push functions)")]
  ci -- "Clerk secret<br/>(per Worker)" --> cfw
  ci -- "public values<br/>(baked into the build)" --> bundle["Browser code"]
```

## If a secret leaks

Rotate it at the source, then update the one place that copy lives:

| Leaked                   | Make a new one in                                         | Then update                                                                                 |
| ------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Cloudflare API token     | Cloudflare → My Profile → API Tokens (roll it)            | GitHub secret                                                                               |
| Convex deploy key        | Convex → prod deployment → Settings (revoke and generate) | GitHub secret                                                                               |
| Clerk secret key         | Clerk → API keys (roll it)                                | GitHub secret and every `.env.local`, then run CI by hand on `main` so every Worker gets it |
| A webhook signing secret | Clerk → Webhooks → that endpoint (roll it)                | The matching Convex deployment                                                              |

Public values never need rotating.

## Moving to a custom domain

What changes when Sanctuary gets its own domain:

1. Add the domain to the `sanctuary-web` Worker in Cloudflare.
2. In Clerk, create the **production instance** for that domain.
3. In GitHub, replace the two Clerk values with the production instance's keys. Nothing live changes yet: CI only reads them when it deploys.
4. In Convex **prod**, point the issuer at the production instance, add a webhook from the production instance, and store its new signing secret.
5. Straight after step 4, run CI by hand on `main`. It rebuilds every app with the new keys and pushes Convex again, so the site and Convex switch to the new instance together. Between steps 4 and 5, sign-in on the live site fails, and every existing session ends.
6. In the Clerk **development** instance, delete webhook 2. Dev keeps working as it does today.

**Accounts don't move on their own.** The production instance starts with no users. Convex finds a user's data by their Clerk user ID, and a user copied to another instance gets a new ID. Before step 4, pick one:

- **Start fresh.** Everyone signs up again and gets a new, empty account. Their old data stays in Convex under the old ID, unused.
- **Carry accounts over.** Copy the users with Clerk's migration tools, then change each Convex `users` row's `clerkId` from the old ID to the new one, so people land back on their own data.

Development doesn't change at all.
