// What a piece of clothing is. No server imports: the schema, the wardrobe functions and the wardrobe app all read this.
import { type Infer, v } from 'convex/values';

export const category = v.union(
  v.literal('tops'),
  v.literal('bottoms'),
  v.literal('onePieces'),
  v.literal('outerwear'),
  v.literal('footwear'),
  v.literal('accessories'),
);
export type Category = Infer<typeof category>;

// In tab order. A type is stored by its label, so renaming one means migrating the rows that use it.
export const categories: Record<Category, { label: string; types: string[] }> =
  {
    tops: {
      label: 'Tops',
      types: [
        'T-Shirts',
        'Shirts',
        'Polos',
        'Long Sleeve Tops',
        'Sweaters',
        'Sweatshirts',
        'Hoodies',
        'Tank Tops',
      ],
    },
    bottoms: {
      label: 'Bottoms',
      types: ['Jeans', 'Pants', 'Shorts', 'Sweatpants', 'Skirts', 'Leggings'],
    },
    onePieces: {
      label: 'One Pieces',
      types: ['Dresses', 'Jumpsuits', 'Suits', 'Traditional Wear'],
    },
    outerwear: {
      label: 'Outerwear',
      types: ['Jackets', 'Coats', 'Blazers', 'Vests', 'Rainwear'],
    },
    footwear: {
      label: 'Footwear',
      types: ['Sneakers', 'Boots', 'Dress Shoes', 'Loafers', 'Sandals'],
    },
    accessories: {
      label: 'Accessories',
      types: [
        'Hats',
        'Glasses',
        'Watches',
        'Jewelry',
        'Belts',
        'Bags',
        'Scarves',
        'Ties',
        'Socks',
      ],
    },
  };

// What a piece is worn for. A piece can have several, or none.
export const occasion = v.union(
  v.literal('gym'),
  v.literal('night'),
  v.literal('lounge'),
  v.literal('work'),
  v.literal('formal'),
);
export const occasions: Record<Infer<typeof occasion>, string> = {
  gym: 'Gymwear',
  night: 'Nightwear',
  lounge: 'Loungewear',
  work: 'Workwear',
  formal: 'Formalwear',
};

// Everything the user tells us about a piece, apart from its brand. The table adds who owns it and who made it.
export const clothingFields = {
  name: v.string(),
  category,
  type: v.string(),
  imageId: v.id('_storage'),
  color: v.optional(v.string()),
  // The label's blend, like 60% cotton and 40% polyester. A percent is a whole number and may be left out.
  materials: v.optional(
    v.array(v.object({ name: v.string(), percent: v.optional(v.number()) })),
  ),
  size: v.optional(v.string()),
  wornFor: v.optional(v.array(occasion)),
  notes: v.optional(v.string()),
  // shortcut: every price is US dollars, as typed (49.99); add a currency field when users outside the US arrive.
  purchasePrice: v.optional(v.number()),
  // A calendar day, YYYY-MM-DD.
  purchaseDate: v.optional(v.string()),
  // The product's page on the web: an http or https address.
  link: v.optional(v.string()),
};

export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const NOTES_MAX = 1000;
export const BRAND_MAX = 60;
export const LINK_MAX = 2000;

// The brand as the app sends it with a piece: its name, and a logo only when one was just uploaded.
export const brandInput = v.object({
  name: v.string(),
  logoId: v.optional(v.id('_storage')),
});

/** Why a brand cannot be saved, or undefined when it can. `logo` is what storage holds for a logo that was just uploaded. */
export function brandProblem(
  name: string,
  logo?: { contentType?: string; size: number } | null,
) {
  if (!name.trim()) return 'Name the brand.';
  if (name.trim().length > BRAND_MAX)
    return `Keep the brand to ${BRAND_MAX} characters.`;
  if (
    logo !== undefined &&
    !(logo?.contentType?.startsWith('image/') && logo.size <= IMAGE_MAX_BYTES)
  )
    return 'The brand logo must be an image under 10 MB.';
}

function isWebLink(link: string) {
  try {
    return /^https?:$/.test(new URL(link).protocol);
  } catch {
    return false;
  }
}

/**
 * What stops a piece from being saved: a message for each field that is wrong, so none when it can be.
 * The keys are the form's field names. `image` is what storage holds for its photo.
 */
export function clothingProblems(
  piece: {
    name: string;
    category: Category;
    type: string;
    materials?: { name: string; percent?: number }[];
    notes?: string;
    purchasePrice?: number;
    purchaseDate?: string;
    link?: string;
  },
  image: { contentType?: string; size: number } | null,
) {
  const materials = piece.materials ?? [];
  // In the order the app reports them: it shows the first.
  const problems = {
    name: !piece.name.trim() && 'Give it a name.',
    photo: !image?.contentType?.startsWith('image/')
      ? 'Add a photo.'
      : image.size > IMAGE_MAX_BYTES && 'The photo is over 10 MB.',
    type:
      !categories[piece.category].types.includes(piece.type) &&
      `${piece.type || 'That'} is not a kind of ${categories[piece.category].label.toLowerCase()}.`,
    purchaseDate:
      piece.purchaseDate !== undefined &&
      !(
        /^\d{4}-\d{2}-\d{2}$/.test(piece.purchaseDate) &&
        !Number.isNaN(Date.parse(piece.purchaseDate))
      ) &&
      'The purchase date is not a date.',
    purchasePrice:
      piece.purchasePrice !== undefined &&
      !(piece.purchasePrice >= 0 && Number.isFinite(piece.purchasePrice)) &&
      'The price must be zero or more.',
    link:
      piece.link !== undefined &&
      !(piece.link.length <= LINK_MAX && isWebLink(piece.link)) &&
      'The link must be a web address starting with https://.',
    materials: materials.some(({ name }) => !name.trim())
      ? 'Name each material.'
      : materials.some(
            ({ percent = 1 }) =>
              !(Number.isInteger(percent) && percent >= 1 && percent <= 100),
          )
        ? 'A material is a whole percent from 1 to 100.'
        : materials.reduce((sum, { percent = 0 }) => sum + percent, 0) > 100 &&
          'The materials add up to more than 100%.',
    notes:
      (piece.notes?.length ?? 0) > NOTES_MAX &&
      `Keep the notes to ${NOTES_MAX} characters.`,
  };
  return Object.fromEntries(
    Object.entries(problems).filter(([, message]) => message),
  ) as Partial<Record<keyof typeof problems, string>>;
}
