import { v } from 'convex/values';
import {
  internalMutation,
  mutation,
  type MutationCtx,
  query,
  type QueryCtx,
} from './_generated/server';

function byClerkId(ctx: QueryCtx, clerkId: string) {
  return ctx.db
    .query('users')
    .withIndex('by_clerk_id', (q) => q.eq('clerkId', clerkId))
    .unique();
}

/** The signed-in user's live row, or null. */
export async function currentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const user = await byClerkId(ctx, identity.subject);
  return user?.deletedAt ? null : user;
}

/** The signed-in user's id, creating their row when the webhook has not landed yet. Null for a deleted user. */
export async function ensureUser(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error('Not authenticated');
  const existing = await byClerkId(ctx, identity.subject);
  if (existing) return existing.deletedAt ? null : existing._id;
  return ctx.db.insert('users', {
    clerkId: identity.subject,
    name: identity.name,
    email: identity.email,
  });
}

// Called by the app on sign-in so a new user's row exists before the webhook lands.
// Only creates: the webhook owns updates, and session-token claims can be stale.
export const store = mutation({ args: {}, handler: ensureUser });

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
      // Their wardrobe goes with them, photos and brand logos included.
      // shortcut: one transaction, fine for hundreds of pieces; batch through the scheduler if wardrobes reach thousands.
      for (const table of ['clothing', 'outfits', 'brands'] as const) {
        const rows = await ctx.db
          .query(table)
          .withIndex('by_user', (q) => q.eq('userId', existing._id))
          .collect();
        for (const row of rows) {
          const file =
            'imageId' in row
              ? row.imageId
              : 'logoId' in row
                ? row.logoId
                : undefined;
          if (file) await ctx.storage.delete(file);
          await ctx.db.delete(row._id);
        }
      }
    } else {
      await ctx.db.insert('users', { clerkId, deletedAt });
    }
  },
});

export const current = query({ args: {}, handler: currentUser });
