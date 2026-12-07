import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    // Clerk's updated_at of the last applied webhook event; older events are ignored.
    clerkUpdatedAt: v.optional(v.number()),
    // Set on user.deleted. Live users are the rows without it.
    deletedAt: v.optional(v.number()),
  }).index('by_clerk_id', ['clerkId']),
});
