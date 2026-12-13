import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { clothingFields } from './clothing';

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

  // Wardrobe: who made the user's clothes. A user has one row per brand name; the logo lives in file storage.
  brands: defineTable({
    userId: v.id('users'),
    name: v.string(),
    logoId: v.optional(v.id('_storage')),
  }).index('by_user', ['userId']),

  // Wardrobe: the clothes a user owns. The photo lives in file storage.
  clothing: defineTable({
    userId: v.id('users'),
    brandId: v.optional(v.id('brands')),
    ...clothingFields,
  }).index('by_user', ['userId']),

  // Wardrobe: pieces saved together under a name.
  outfits: defineTable({
    userId: v.id('users'),
    name: v.string(),
    clothingIds: v.array(v.id('clothing')),
  }).index('by_user', ['userId']),
});
