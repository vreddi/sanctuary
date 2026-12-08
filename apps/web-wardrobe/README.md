# Sanctuary Wardrobe

A micro-frontend app mounted at `/wardrobe` (Vite `base` in `vite.config.ts`). It shares the document shell, Clerk and Convex with the other apps through `@sanctuary/web-shell`; Convex functions still live in `apps/web/convex`.

## Develop

1. `cp .env.example .env.local` and copy the values from `apps/web/.env.local`.
2. `pnpm nx dev @sanctuary/web` runs it inside the web app at http://localhost:3000/wardrobe/ (with the other micro-frontends and `convex dev`). `pnpm nx dev @sanctuary/web-wardrobe` runs it alone at http://localhost:3001/wardrobe/.
