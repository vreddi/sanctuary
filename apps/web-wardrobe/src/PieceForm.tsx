import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useForm, useStore } from '@tanstack/react-form';
import { useMutation, useQuery } from 'convex/react';
import type { FunctionReturnType } from 'convex/server';
import { ConvexError } from 'convex/values';
import { Camera, ImageSquare, Plus, Trash, X } from '@phosphor-icons/react';
import {
  BRAND_MAX,
  type Category,
  type Id,
  LINK_MAX,
  NOTES_MAX,
  api,
  categories,
  clothingProblems,
  occasions,
} from './convex';
import { Fluff, fabrics } from './Fluff';
import { shrink } from './image';
import { control, focusRing, invalidEdge, surface } from './ui';

/** A piece as the wardrobe query returns it. */
export type Piece = FunctionReturnType<typeof api.wardrobe.clothing>[number];

const colors = [
  'Black',
  'White',
  'Grey',
  'Navy',
  'Blue',
  'Green',
  'Olive',
  'Brown',
  'Beige',
  'Cream',
  'Red',
  'Pink',
  'Purple',
  'Yellow',
  'Orange',
  'Multicolor',
];
const occasionIds = Object.keys(occasions) as (keyof typeof occasions)[];

const legend = 'mb-1.5 text-[15px] font-medium';

// What the form holds: every field as it was typed.
type Values = {
  photo: File | undefined;
  name: string;
  category: Category;
  type: string;
  brand: string;
  // A logo picked for the brand, kept only when the brand is named.
  logo: File | undefined;
  size: string;
  color: string;
  materials: { percent: string; name: string }[];
  wornFor: typeof occasionIds;
  notes: string;
  purchasePrice: string;
  purchaseDate: string;
  link: string;
};

/** The piece the typed values describe. An empty field is left out, so the piece simply does not have it. */
function toPiece(value: Values) {
  const text = (typed: string) => typed.trim() || undefined;
  const materials = value.materials
    .map(({ name, percent }) => ({
      name: name.trim(),
      percent: percent ? Number(percent) : undefined,
    }))
    // A row left blank is dropped; one with only a percent stays, so the user is asked to name it.
    .filter(({ name, percent }) => name || percent !== undefined);
  return {
    name: value.name.trim(),
    category: value.category,
    type: value.type,
    size: text(value.size),
    color: text(value.color),
    materials: materials.length ? materials : undefined,
    wornFor: value.wornFor.length ? value.wornFor : undefined,
    notes: text(value.notes),
    purchasePrice: value.purchasePrice
      ? Number(value.purchasePrice)
      : undefined,
    purchaseDate: value.purchaseDate || undefined,
    link: text(value.link),
  };
}

/** The dialog that adds a piece, or edits and removes `piece`. `start` is where a new piece begins. */
export function PieceForm({
  piece,
  start,
  onClose,
}: {
  piece?: Piece;
  start: { category: Category; type?: string };
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const generateUploadUrl = useMutation(api.wardrobe.generateUploadUrl);
  const save = useMutation(api.wardrobe.saveClothing);
  const remove = useMutation(api.wardrobe.removeClothing);
  const [busy, setBusy] = useState(false);
  // What the server, or the upload, said about the last attempt.
  const [refused, setRefused] = useState<string>();
  const brands = useQuery(api.wardrobe.brands);
  const title = useId();
  const brandField = useId();
  const brandList = useId();
  const fabricList = useId();

  const category = piece?.category ?? start.category;
  const defaultValues: Values = {
    photo: undefined,
    name: piece?.name ?? '',
    category,
    type: piece?.type ?? start.type ?? categories[category].types[0],
    brand: piece?.brand?.name ?? '',
    logo: undefined,
    size: piece?.size ?? '',
    color: piece?.color ?? '',
    materials: piece?.materials?.map(({ name, percent }) => ({
      name,
      percent: percent?.toString() ?? '',
    })) ?? [{ percent: '', name: '' }],
    wornFor: piece?.wornFor ?? [],
    notes: piece?.notes ?? '',
    purchasePrice: piece?.purchasePrice?.toString() ?? '',
    purchaseDate: piece?.purchaseDate ?? '',
    link: piece?.link ?? '',
  };
  // The same check the server runs, so the two never disagree. The photo is measured there, after it is shrunk.
  const problemsOf = (value: Values) =>
    clothingProblems(
      toPiece(value),
      value.photo || piece ? { contentType: 'image/', size: 0 } : null,
    );
  const form = useForm({
    defaultValues,
    // Lets a submit run again after a refused one, so it re-checks the fixed values. Invalid values still never reach onSubmit.
    canSubmitWhenInvalid: true,
    validators: {
      onSubmit: ({ value }) => Object.values(problemsOf(value))[0],
    },
    onSubmit: ({ value }) =>
      attempt(async () => {
        const brand = value.brand.trim();
        await save({
          id: piece?._id,
          ...toPiece(value),
          imageId: value.photo
            ? await upload(value.photo, 1600)
            : piece!.imageId,
          brand: brand
            ? {
                name: brand,
                logoId: value.logo && (await upload(value.logo, 256)),
              }
            : undefined,
        });
      }),
  });
  const photo = useStore(form.store, (state) => state.values.photo);
  const values = useStore(form.store, (state) => state.values);
  const attempted = useStore(
    form.store,
    (state) => state.submissionAttempts > 0,
  );
  // Once a save has been tried, what is still wrong is followed as the user types: each field's red edge goes when it is fixed.
  const problems: ReturnType<typeof problemsOf> = attempted
    ? problemsOf(values)
    : {};
  const logo = useStore(form.store, (state) => state.values.logo);
  const preview = usePreview(photo);
  const logoPreview = usePreview(logo);

  useEffect(() => {
    // Strict mode runs this twice, and opening an open dialog throws.
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  // Pasting anywhere in the dialog takes an image off the clipboard: a screenshot, a copied picture or a copied file.
  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      const image = [...(event.clipboardData?.files ?? [])].find((file) =>
        file.type.startsWith('image/'),
      );
      if (!image) return;
      event.preventDefault();
      form.setFieldValue('photo', image);
    };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, [form]);

  // Shrinks an image, stores it, and returns its storage id.
  async function upload(file: File, longestSide: number) {
    const body = await shrink(file, longestSide).catch(() => {
      throw new ConvexError(
        `${file.name} could not be read. Try a JPEG or PNG.`,
      );
    });
    const response = await fetch(await generateUploadUrl(), {
      method: 'POST',
      headers: { 'Content-Type': body.type },
      body,
    });
    if (!response.ok) throw new Error('Upload failed');
    return ((await response.json()) as { storageId: Id<'_storage'> }).storageId;
  }

  // Runs `work`, shows what went wrong, and closes the dialog when nothing did.
  async function attempt(work: () => Promise<unknown>) {
    setBusy(true);
    setRefused(undefined);
    try {
      await work();
      onClose();
    } catch (error) {
      setRefused(
        error instanceof ConvexError
          ? String(error.data)
          : 'That did not go through. Check your connection and try again.',
      );
      setBusy(false);
    }
  }

  // A plain text field of the form.
  const input = (
    name: 'name' | 'size' | 'color' | 'purchasePrice' | 'purchaseDate' | 'link',
    props: ComponentProps<typeof Field>,
  ) => (
    <form.Field name={name}>
      {(field) => (
        <Field
          {...props}
          aria-invalid={name in problems}
          value={field.state.value}
          onChange={(event) => field.handleChange(event.target.value)}
          onBlur={field.handleBlur}
        />
      )}
    </form.Field>
  );

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(46rem,calc(100vw-2rem))] overflow-y-auto rounded-4xl border-[1.5px] border-white bg-canvas p-6 font-soft text-char shadow-[0_24px_60px_-30px_rgb(60_50_35/0.5)] backdrop:bg-char/40 backdrop:backdrop-blur-sm sm:p-8 dark:border-white/10 dark:backdrop:bg-black/60"
    >
      <form
        // The form's own check replaces the browser's validation bubbles.
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
        className="grid gap-6 sm:grid-cols-[14rem_1fr]"
      >
        <h2
          id={title}
          className="text-3xl font-semibold tracking-[-0.03em] sm:col-span-2"
        >
          {piece ? 'Edit piece' : 'Add clothing'}
        </h2>

        <div className="grid content-start gap-2">
          <label
            className={`${surface} relative grid aspect-3/4 cursor-pointer place-items-center overflow-hidden text-center text-[15px] font-medium text-mute outline-offset-2 outline-char focus-within:outline-2 hover:bg-white has-aria-invalid:border-red-400 has-aria-invalid:ring-4 has-aria-invalid:ring-red-400/25 dark:hover:bg-white/12 dark:has-aria-invalid:border-red-400`}
          >
            {(preview ?? piece?.imageUrl) ? (
              <>
                <img
                  src={preview ?? piece?.imageUrl ?? undefined}
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                />
                <span className="sr-only">Change the photo</span>
              </>
            ) : (
              <span className="grid justify-items-center gap-2 p-4">
                <Camera className="size-8" aria-hidden />
                {piece ? 'Change the photo' : 'Add a photo'}
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              aria-invalid={'photo' in problems}
              className="sr-only"
              onChange={(event) => {
                // Cancelling the picker keeps the photo already chosen.
                const file = event.target.files?.[0];
                if (file) form.setFieldValue('photo', file);
              }}
            />
          </label>
          <p className="text-center text-sm text-mute">
            Click to choose one, or paste it in.
          </p>
        </div>

        <div className="grid content-start gap-4 sm:grid-cols-2">
          {input('name', {
            label: 'Name',
            required: true,
            maxLength: 80,
            placeholder: 'Grey heavyweight tee',
            className: 'sm:col-span-2',
          })}
          <form.Field name="category">
            {(field) => (
              <label className="grid gap-1.5 text-[15px] font-medium">
                Category
                <select
                  value={field.state.value}
                  onChange={(event) => {
                    const next = event.target.value as Category;
                    field.handleChange(next);
                    // Each category has its own types, so the old one no longer applies.
                    form.setFieldValue('type', categories[next].types[0]);
                  }}
                  className={control}
                >
                  {Object.entries(categories).map(([id, { label }]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </form.Field>
          <form.Subscribe selector={(state) => state.values.category}>
            {(chosen) => (
              <form.Field name="type">
                {(field) => (
                  <label className="grid gap-1.5 text-[15px] font-medium">
                    Type
                    <select
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      aria-invalid={'type' in problems}
                      className={control}
                    >
                      {categories[chosen].types.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                )}
              </form.Field>
            )}
          </form.Subscribe>
          <form.Field name="brand">
            {(field) => {
              // Typing a brand the user already has brings its logo with it.
              const known = brands?.find(
                (brand) =>
                  brand.name.toLowerCase() ===
                  field.state.value.trim().toLowerCase(),
              );
              const shown = logoPreview ?? known?.logoUrl;
              return (
                <div className="grid gap-1.5 text-[15px] font-medium">
                  <label htmlFor={brandField}>Brand</label>
                  <div className="flex gap-2">
                    {/* White in both themes: most logos are drawn for a white page. */}
                    <label className="relative grid size-12 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-[18px] border border-white bg-white text-[#68635c] outline-offset-2 outline-char focus-within:outline-2 dark:border-white/10">
                      {shown ? (
                        <img
                          src={shown}
                          alt=""
                          className="absolute inset-0 size-full object-contain p-1.5"
                        />
                      ) : (
                        <ImageSquare className="size-5" aria-hidden />
                      )}
                      <span className="sr-only">
                        {shown ? 'Change the brand logo' : 'Add a brand logo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) form.setFieldValue('logo', file);
                        }}
                      />
                    </label>
                    <input
                      id={brandField}
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      maxLength={BRAND_MAX}
                      list={brandList}
                      className={control}
                    />
                    <datalist id={brandList}>
                      {brands?.map((brand) => (
                        <option key={brand._id} value={brand.name} />
                      ))}
                    </datalist>
                  </div>
                </div>
              );
            }}
          </form.Field>
          {input('size', { label: 'Size', placeholder: 'M, 32, 10.5' })}
          {input('color', { label: 'Color', options: colors })}
          {input('purchaseDate', { label: 'Purchase date', type: 'date' })}
          {input('purchasePrice', {
            label: 'Purchase price',
            type: 'number',
            inputMode: 'decimal',
            min: 0,
            step: '0.01',
            lead: '$',
          })}
          {input('link', {
            label: 'Product link',
            type: 'url',
            inputMode: 'url',
            maxLength: LINK_MAX,
            placeholder: 'https://',
            className: 'sm:col-span-2',
            aside: piece?.link && (
              <a
                href={piece.link}
                target="_blank"
                rel="noreferrer"
                className={`${focusRing} rounded text-mute underline`}
              >
                Open
              </a>
            ),
          })}

          <form.Field name="materials" mode="array">
            {(rows) => (
              <fieldset className="grid gap-2 sm:col-span-2">
                <legend className={legend}>Material</legend>
                {rows.state.value.map((_, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[4.5rem_auto_1fr_auto] items-center gap-2"
                  >
                    <form.Field name={`materials[${i}].percent`}>
                      {(field) => (
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={100}
                          step={1}
                          value={field.state.value}
                          onChange={(event) =>
                            field.handleChange(event.target.value)
                          }
                          aria-label="Percent"
                          aria-invalid={'materials' in problems}
                          placeholder="60"
                          className={`${control} px-3 text-center`}
                        />
                      )}
                    </form.Field>
                    <span aria-hidden className="text-mute">
                      %
                    </span>
                    <form.Field name={`materials[${i}].name`}>
                      {(field) => (
                        <span className="relative block">
                          <Fluff
                            material={field.state.value}
                            className="pointer-events-none absolute top-1/2 left-2.5 size-7 -translate-y-1/2"
                          />
                          <input
                            value={field.state.value}
                            onChange={(event) =>
                              field.handleChange(event.target.value)
                            }
                            aria-label="Material"
                            aria-invalid={'materials' in problems}
                            placeholder="Cotton"
                            list={fabricList}
                            className={`${control} pl-11`}
                          />
                        </span>
                      )}
                    </form.Field>
                    <button
                      type="button"
                      aria-label="Remove this material"
                      disabled={rows.state.value.length === 1}
                      onClick={() => rows.removeValue(i)}
                      className={`${focusRing} grid size-9 place-items-center rounded-full text-mute hover:text-char disabled:invisible`}
                    >
                      <X aria-hidden />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => rows.pushValue({ percent: '', name: '' })}
                  className={`${focusRing} flex items-center gap-1.5 justify-self-start rounded text-[15px] font-medium text-mute hover:text-char`}
                >
                  <Plus weight="bold" aria-hidden />
                  Add another material
                </button>
                <datalist id={fabricList}>
                  {fabrics.map((fabric) => (
                    <option key={fabric} value={fabric} />
                  ))}
                </datalist>
              </fieldset>
            )}
          </form.Field>

          <form.Field name="wornFor">
            {(field) => (
              <fieldset className="sm:col-span-2">
                <legend className={legend}>Worn for</legend>
                <div className="flex flex-wrap gap-2">
                  {occasionIds.map((id) => (
                    <label
                      key={id}
                      className={`${surface} flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] font-medium outline-offset-2 outline-char has-checked:border-char has-focus-visible:outline-2 dark:has-checked:border-char`}
                    >
                      <input
                        type="checkbox"
                        checked={field.state.value.includes(id)}
                        onChange={(event) =>
                          field.handleChange(
                            event.target.checked
                              ? [...field.state.value, id]
                              : field.state.value.filter(
                                  (other) => other !== id,
                                ),
                          )
                        }
                        className="size-4 accent-char"
                      />
                      {occasions[id]}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </form.Field>

          <form.Field name="notes">
            {(field) => (
              <label className="grid gap-1.5 text-[15px] font-medium sm:col-span-2">
                Notes
                <textarea
                  rows={3}
                  maxLength={NOTES_MAX}
                  aria-invalid={'notes' in problems}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="Runs small. Hand wash only."
                  className={`${surface} ${focusRing} ${invalidEdge} w-full px-4 py-3 text-base font-normal`}
                />
              </label>
            )}
          </form.Field>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          {piece && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (
                  confirm(
                    `Remove ${piece.name} from your wardrobe and your outfits?`,
                  )
                )
                  void attempt(() => remove({ id: piece._id }));
              }}
              className={`${surface} ${focusRing} flex h-12 items-center gap-2 rounded-full px-5 font-medium disabled:opacity-50`}
            >
              <Trash aria-hidden />
              Remove
            </button>
          )}
          <p
            role="alert"
            className="flex-1 text-[15px] font-medium text-red-700 dark:text-red-400"
          >
            {refused ?? Object.values(problems)[0]}
          </p>
          <button
            type="button"
            onClick={onClose}
            className={`${focusRing} h-12 rounded-full px-5 font-medium text-mute`}
          >
            Cancel
          </button>
          <button
            disabled={busy}
            className={`${focusRing} h-12 rounded-full bg-char px-6 font-medium text-canvas disabled:opacity-50`}
          >
            {busy ? 'Saving…' : piece ? 'Save' : 'Add to wardrobe'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

// A URL for showing a picked file, released when the file changes or the dialog closes.
function usePreview(file?: File) {
  const url = useMemo(() => file && URL.createObjectURL(file), [file]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return url;
}

/** A labelled input. `options` are suggestions; the user can still type anything. `lead` is a fixed marker before the value, `aside` sits across from the label. */
function Field({
  label,
  options,
  lead,
  aside,
  className = '',
  ...props
}: {
  label: string;
  options?: string[];
  lead?: string;
  aside?: ReactNode;
} & ComponentProps<'input'>) {
  const list = useId();
  return (
    <label className={`grid gap-1.5 text-[15px] font-medium ${className}`}>
      <span className="flex justify-between gap-3">
        {label}
        {aside}
      </span>
      <span className="relative block">
        {lead && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-mute"
          >
            {lead}
          </span>
        )}
        <input
          className={`${control} ${lead ? 'pl-8' : ''}`}
          list={options && list}
          {...props}
        />
      </span>
      {options && (
        <datalist id={list}>
          {options.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      )}
    </label>
  );
}
