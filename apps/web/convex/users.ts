import { v } from 'convex/values';
import {
  internalMutation,
  mutation,
  query,
  type QueryCtx,
} from './_generated/server';

function byClerkId(ctx: QueryCtx, clerkId: string) {
  return ctx.db
    .query('users')
    .withIndex('by_clerk_id', (q) => q.eq('clerkId', clerkId))
    .unique();
}

// Called by the app on sign-in so a new user's row exists before the webhook lands.
// Only creates: the webhook owns updates, and session-token claims can be stale.
export const store = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');
    const existing = await byClerkId(ctx, identity.subject);
    if (existing) return existing.deletedAt ? null : existing._id;
    return ctx.db.insert('users', {
      clerkId: identity.subject,
      name: identity.name,
      email: identity.email,
    });
  },
});

// Webhook user.created / user.updated. Svix retries can deliver events late or out of
// order, so never resurrect a deleted user or overwrite newer data with an older event.
export const upsertFromClerk = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    clerkUpdatedAt: v.number(),
  },
  handler: async (ctx, user) => {
    const existing = await byClerkId(ctx, user.clerkId);
    if (!existing) {
      await ctx.db.insert('users', user);
      return;
    }
    if (existing.deletedAt) return;
    if ((existing.clerkUpdatedAt ?? 0) > user.clerkUpdatedAt) return;
    await ctx.db.patch(existing._id, user);
  },
});

// Webhook user.deleted. Keeps a PII-free tombstone (Clerk never reuses user IDs) so late
// events for this user are ignored, and other tables can still reference the row.
export const deleteFromClerk = internalMutation({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const existing = await byClerkId(ctx, clerkId);
    if (existing?.deletedAt) return;
    const deletedAt = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        deletedAt,
        name: undefined,
        email: undefined,
      });
    } else {
      await ctx.db.insert('users', { clerkId, deletedAt });
    }
  },
});

export const current = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await byClerkId(ctx, identity.subject);
    return user?.deletedAt ? null : user;
  },
});
