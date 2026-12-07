import { defineApp } from 'convex/server';
import { v } from 'convex/values';

// Set per deployment with: npx convex env set <NAME> <value>
export default defineApp({
  env: {
    // Clerk Frontend API URL
    CLERK_JWT_ISSUER_DOMAIN: v.string(),
    // Clerk dashboard -> Webhooks -> endpoint -> Signing Secret (whsec_...)
    CLERK_WEBHOOK_SIGNING_SECRET: v.string(),
  },
});
