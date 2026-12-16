import { ConvexError, v } from 'convex/values';
import type { Id } from './_generated/dataModel';
import {
  type MutationCtx,
  type QueryCtx,
  mutation,
  query,
} from './_generated/server';
import {
  brandInput,
  brandProblem,
  clothingFields,
  clothingProblems,
} from './clothing';
import { currentUser, ensureUser } from './users';

// Every function here reads and writes only the signed-in user's rows.
// A ConvexError carries a message the app shows as it is.

async function signedIn(ctx: MutationCtx) {
  const userId = await ensureUser(ctx);
  if (!userId) throw new Error('Not authenticated');
  return userId;
}

// The user's brands with a URL for each logo. Like a photo's, the URL is unguessable but open to anyone holding it.
async function brandsOf(ctx: QueryCtx, userId: Id<'users'>) {
  const brands = await ctx.db
    .query('brands')
    .withIndex('by_user', (q) => q.eq('userId', userId))
    .collect();
  return Promise.all(
    brands.map(async (brand) => ({
      ...brand,
      logoUrl: brand.logoId ? await ctx.storage.getUrl(brand.logoId) : null,
    })),
  );
}

export const brands = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    return user ? brandsOf(ctx, user._id) : [];
  },
});

export const clothing = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return [];
    // shortcut: loads the whole wardrobe at once; paginate when someone owns thousands of pieces.
    const pieces = await ctx.db
      .query('clothing')
      .withIndex('by_user', (q) => q.eq('userId', user._id))
      .collect();
    const brands = await brandsOf(ctx, user._id);
    return Promise.all(
      pieces.map(async (piece) => ({
        ...piece,
        brand: brands.find((brand) => brand._id === piece.brandId),
        // Unguessable, but anyone holding the URL can open the photo.
        imageUrl: await ctx.storage.getUrl(piece.imageId),
      })),
    );
  },
});

export const outfits = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return [];
    return ctx.db
      .query('outfits')
      .withIndex('by_user', (q) => q.eq('userId', user._id))
      .collect();
  },
});

// Step one of adding a photo: the app posts the file to this URL, then saves the storage id it gets back.
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await signedIn(ctx);
    return ctx.storage.generateUploadUrl();
  },
});

// The id of the user's brand with that name, made if it is new. A logo sent along replaces the one it had.
async function brandFor(
  ctx: MutationCtx,
  userId: Id<'users'>,
  { name, logoId }: { name: string; logoId?: Id<'_storage'> },
) {
  const problem = brandProblem(
    name,
    logoId && (await ctx.db.system.get(logoId)),
  );
  if (problem) throw new ConvexError(problem);
  const brands = await ctx.db
    .query('brands')
    .withIndex('by_user', (q) => q.eq('userId', userId))
    .collect();
  // Nike and nike are one brand.
  const existing = brands.find(
    (brand) => brand.name.toLowerCase() === name.trim().toLowerCase(),
  );
  if (!existing)
    return ctx.db.insert('brands', { userId, name: name.trim(), logoId });
  if (logoId && logoId !== existing.logoId) {
    await ctx.db.patch(existing._id, { logoId });
    if (existing.logoId) await ctx.storage.delete(existing.logoId);
  }
  return existing._id;
}

// Adds a piece, or with `id` rewrites one the user owns.
export const saveClothing = mutation({
  args: {
    id: v.optional(v.id('clothing')),
    ...clothingFields,
    brand: v.optional(brandInput),
  },
  handler: async (ctx, { id, brand, ...piece }) => {
    const userId = await signedIn(ctx);
    const existing = id ? await ctx.db.get(id) : null;
    if (id && existing?.userId !== userId)
      throw new ConvexError('That piece is not in your wardrobe.');
    const [problem] = Object.values(
      clothingProblems(piece, await ctx.db.system.get(piece.imageId)),
    );
    // shortcut: a rejected upload stays in storage (throwing rolls back a delete); sweep unreferenced files on a cron if they add up.
    if (problem) throw new ConvexError(problem);

    const row = {
      userId,
      ...piece,
      name: piece.name.trim(),
      brandId: brand && (await brandFor(ctx, userId, brand)),
    };
    if (!existing) return ctx.db.insert('clothing', row);
    // Replace, not patch, so a field the user emptied is cleared.
    await ctx.db.replace(existing._id, row);
    if (existing.imageId !== piece.imageId)
      await ctx.storage.delete(existing.imageId);
    return existing._id;
  },
});

export const removeClothing = mutation({
  args: { id: v.id('clothing') },
  handler: async (ctx, { id }) => {
    const userId = await signedIn(ctx);
    const piece = await ctx.db.get(id);
    if (piece?.userId !== userId) return;
    // Outfits forget the piece; one left with nothing goes too.
    const outfits = await ctx.db
      .query('outfits')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();
    for (const outfit of outfits) {
      if (!outfit.clothingIds.includes(id)) continue;
      const clothingIds = outfit.clothingIds.filter((other) => other !== id);
      if (clothingIds.length) await ctx.db.patch(outfit._id, { clothingIds });
      else await ctx.db.delete(outfit._id);
    }
    await ctx.storage.delete(piece.imageId);
    await ctx.db.delete(id);
  },
});

export const saveOutfit = mutation({
  args: { name: v.string(), clothingIds: v.array(v.id('clothing')) },
  handler: async (ctx, args) => {
    const userId = await signedIn(ctx);
    const name = args.name.trim();
    const clothingIds = [...new Set(args.clothingIds)];
    if (!name) throw new ConvexError('Give the outfit a name.');
    if (!clothingIds.length) throw new ConvexError('Pick at least one piece.');
    for (const id of clothingIds)
      if ((await ctx.db.get(id))?.userId !== userId)
        throw new ConvexError('That piece is not in your wardrobe.');
    return ctx.db.insert('outfits', { userId, name, clothingIds });
  },
});

export const removeOutfit = mutation({
  args: { id: v.id('outfits') },
  handler: async (ctx, { id }) => {
    const userId = await signedIn(ctx);
    if ((await ctx.db.get(id))?.userId === userId) await ctx.db.delete(id);
  },
});
