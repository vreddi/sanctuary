import { type FormEvent, type ReactNode, useState } from 'react';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { auth } from '@clerk/tanstack-react-start/server';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { ConvexError } from 'convex/values';
import {
  CheckCircle,
  CoatHanger,
  PencilSimple,
  Plus,
  Trash,
  X,
} from '@phosphor-icons/react';
import { type Category, type Id, api, categories } from '../convex';
import { Fluff } from '../Fluff';
import { type Piece, PieceForm } from '../PieceForm';
import { control, focusRing, surface } from '../ui';

const requireUser = createServerFn().handler(async () => {
  // href, not to: /sign-in belongs to the web app, outside this app's /wardrobe base.
  if (!(await auth()).isAuthenticated) throw redirect({ href: '/sign-in' });
});

export const Route = createFileRoute('/')({
  beforeLoad: () => requireUser(),
  component: Wardrobe,
});

type Tab = 'outfits' | Category;
const order = Object.keys(categories) as Category[];
const tabs: { id: Tab; label: string }[] = [
  { id: 'outfits', label: 'Outfits' },
  ...order.map((id) => ({ id, label: categories[id].label })),
];

const card = `${surface} ${focusRing} block w-full p-2 text-left transition hover:bg-white aria-pressed:border-char aria-pressed:bg-white dark:hover:bg-white/12 dark:aria-pressed:border-char dark:aria-pressed:bg-white/12`;
const cornerButton = `${focusRing} absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-canvas/85 backdrop-blur`;

// Laid out like a game's wardrobe screen: sections across the top, kinds of clothing down the side, and what you
// have on to the right. That last panel stands where the user's own avatar will.
function Wardrobe() {
  const { isAuthenticated } = useConvexAuth();
  const pieces = useQuery(api.wardrobe.clothing, isAuthenticated ? {} : 'skip');
  const outfits = useQuery(api.wardrobe.outfits, isAuthenticated ? {} : 'skip');
  const saveOutfit = useMutation(api.wardrobe.saveOutfit);
  const removeOutfit = useMutation(api.wardrobe.removeOutfit);
  const [tab, setTab] = useState<Tab>('tops');
  // The kind picked within the section; none means all of them.
  const [type, setType] = useState<string>();
  const [wornIds, setWornIds] = useState<Id<'clothing'>[]>([]);
  const [editing, setEditing] = useState<Piece | 'new'>();
  const [problem, setProblem] = useState<string>();

  // Read from the query, so a piece removed while it was on drops out.
  const worn = (pieces ?? [])
    .filter((piece) => wornIds.includes(piece._id))
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
  // The saved outfit made of exactly what is on, if there is one.
  const saved = outfits?.find(
    ({ clothingIds }) =>
      clothingIds.length === worn.length &&
      worn.every((piece) => clothingIds.includes(piece._id)),
  );
  const inTab = (pieces ?? []).filter((piece) => piece.category === tab);
  const shown = type ? inTab.filter((piece) => piece.type === type) : inTab;

  const open = (to: Tab) => {
    setTab(to);
    setType(undefined);
  };
  const toggle = (id: Id<'clothing'>) =>
    setWornIds((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get('name') as string;
    setProblem(undefined);
    saveOutfit({ name, clothingIds: worn.map((piece) => piece._id) }).then(
      () => open('outfits'),
      (error) =>
        setProblem(
          error instanceof ConvexError
            ? String(error.data)
            : 'That did not save. Check your connection and try again.',
        ),
    );
  }

  return (
    // -mb-32 cancels the body padding the shell reserves for the dock; the padding here keeps content clear of it.
    <main className="-mb-32 min-h-dvh bg-canvas px-4 pt-6 pb-36 font-soft text-char scheme-light-dark sm:px-8 sm:pt-10">
      <div className="mx-auto grid max-w-7xl gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-5xl font-semibold tracking-[-0.03em]">
              Wardrobe
            </h1>
            <p className="mt-1 text-lg text-mute">
              {pieces && outfits
                ? `${pieces.length} ${pieces.length === 1 ? 'piece' : 'pieces'} · ${outfits.length} ${outfits.length === 1 ? 'outfit' : 'outfits'}`
                : 'Opening your wardrobe…'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing('new')}
            className={`${focusRing} flex h-12 items-center gap-2 rounded-full bg-char px-6 font-medium text-canvas`}
          >
            <Plus weight="bold" aria-hidden />
            Add clothing
          </button>
        </header>

        <nav
          aria-label="Sections"
          className={`${surface} flex max-w-full gap-1 justify-self-start overflow-x-auto rounded-full p-1.25 text-[15px] font-medium`}
        >
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-current={id === tab ? 'true' : undefined}
              onClick={() => open(id)}
              className={`${focusRing} flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 ${id === tab ? 'bg-char text-canvas' : 'text-mute hover:text-char'}`}
            >
              {/* The dot marks where what you have on comes from. */}
              {(id === 'outfits'
                ? saved
                : worn.some((piece) => piece.category === id)) && (
                <span className="size-1.75 rounded-full bg-apricot">
                  <span className="sr-only">Wearing from </span>
                </span>
              )}
              {label}
              {id === tab && <span className="sr-only">, open</span>}
            </button>
          ))}
        </nav>

        <div
          className={`grid items-start gap-6 ${tab === 'outfits' ? 'lg:grid-cols-[1fr_20rem]' : 'lg:grid-cols-[14rem_1fr_20rem]'}`}
        >
          {tab !== 'outfits' && (
            // The negative margin gives the focus ring room inside the scroll area.
            <ul
              aria-label={`Kinds of ${categories[tab].label.toLowerCase()}`}
              className="-m-1 flex gap-1 overflow-x-auto p-1 lg:flex-col"
            >
              {[undefined, ...categories[tab].types].map((kind) => {
                const mine = kind
                  ? inTab.filter((piece) => piece.type === kind)
                  : inTab;
                return (
                  <li key={kind ?? ''} className="shrink-0">
                    <button
                      type="button"
                      aria-current={kind === type ? 'true' : undefined}
                      onClick={() => setType(kind)}
                      className={`${focusRing} flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[17px] font-medium ${kind === type ? 'bg-white shadow-[0_8px_24px_-16px_rgb(60_50_35/0.5)] dark:bg-white/12' : 'text-mute hover:text-char'}`}
                    >
                      <span className="flex-1">
                        {kind ?? `All ${categories[tab].label.toLowerCase()}`}
                      </span>
                      {mine.some((piece) => wornIds.includes(piece._id)) && (
                        <CheckCircle
                          weight="fill"
                          className="size-5 text-char"
                          aria-label="Wearing"
                        />
                      )}
                      <span className="text-[15px] text-mute tabular-nums">
                        {mine.length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <section
            aria-label={
              tab === 'outfits' ? 'Outfits' : (type ?? categories[tab].label)
            }
          >
            {!pieces || !outfits ? null : tab === 'outfits' ? (
              outfits.length ? (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
                  {outfits.map((outfit) => {
                    const photos = pieces
                      .filter((piece) => outfit.clothingIds.includes(piece._id))
                      .slice(0, 4);
                    const on = saved?._id === outfit._id;
                    return (
                      <li key={outfit._id} className="relative">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() =>
                            setWornIds(on ? [] : outfit.clothingIds)
                          }
                          className={card}
                        >
                          <span className="grid aspect-square grid-cols-2 grid-rows-2 gap-1 overflow-hidden rounded-xl">
                            {photos.map((piece, i) => (
                              <Photo
                                key={piece._id}
                                piece={piece}
                                // One photo fills the square, two stand side by side, three give the first a full column.
                                className={`size-full min-h-0 ${photos.length === 1 ? 'col-span-2 row-span-2' : photos.length === 2 || (photos.length === 3 && i === 0) ? 'row-span-2' : ''}`}
                              />
                            ))}
                          </span>
                          <span className="mt-2 block truncate px-1 font-medium">
                            {outfit.name}
                          </span>
                          <span className="block px-1 pb-1 text-sm text-mute">
                            {outfit.clothingIds.length}{' '}
                            {outfit.clothingIds.length === 1
                              ? 'piece'
                              : 'pieces'}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${outfit.name}`}
                          onClick={() => {
                            if (confirm(`Delete the outfit ${outfit.name}?`))
                              void removeOutfit({ id: outfit._id });
                          }}
                          className={cornerButton}
                        >
                          <Trash aria-hidden />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <Empty title="No outfits yet">
                  <p className="max-w-sm text-mute">
                    Pick pieces from the other sections, then save what you have
                    on as an outfit.
                  </p>
                </Empty>
              )
            ) : shown.length ? (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
                {shown.map((piece) => (
                  <li key={piece._id} className="relative">
                    <button
                      type="button"
                      aria-pressed={wornIds.includes(piece._id)}
                      onClick={() => toggle(piece._id)}
                      className={card}
                    >
                      <Photo
                        piece={piece}
                        className="aspect-3/4 w-full rounded-xl"
                      />
                      <span className="mt-2 block truncate px-1 font-medium">
                        {piece.name}
                      </span>
                      <span className="flex items-center gap-1.5 px-1 pb-1 text-sm text-mute">
                        {piece.brand?.logoUrl && (
                          <img
                            src={piece.brand.logoUrl}
                            alt=""
                            className="size-4.5 shrink-0 rounded bg-white object-contain"
                          />
                        )}
                        <span className="truncate">
                          {[piece.brand?.name, piece.color]
                            .filter(Boolean)
                            .join(' · ') || piece.type}
                        </span>
                        {piece.materials && (
                          <Blend materials={piece.materials} />
                        )}
                      </span>
                    </button>
                    {wornIds.includes(piece._id) && (
                      <CheckCircle
                        weight="fill"
                        aria-hidden
                        className="pointer-events-none absolute top-4 left-4 size-8 rounded-full bg-canvas"
                      />
                    )}
                    <button
                      type="button"
                      aria-label={`Edit ${piece.name}`}
                      onClick={() => setEditing(piece)}
                      className={cornerButton}
                    >
                      <PencilSimple aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty
                title={`No ${(type ?? categories[tab].label).toLowerCase()} yet`}
              >
                <button
                  type="button"
                  onClick={() => setEditing('new')}
                  className={`${surface} ${focusRing} flex h-12 items-center gap-2 rounded-full px-5 font-medium hover:bg-white dark:hover:bg-white/12`}
                >
                  <Plus weight="bold" aria-hidden />
                  Add one
                </button>
              </Empty>
            )}
          </section>

          <aside
            aria-label="What you have on"
            className={`${surface} grid gap-4 rounded-4xl p-5 lg:sticky lg:top-6`}
          >
            <h2 className="text-2xl font-semibold tracking-[-0.02em]">
              Wearing
            </h2>
            {worn.length === 0 ? (
              <p className="text-mute">
                Pick pieces to put an outfit together.
              </p>
            ) : (
              <>
                <ul className="grid gap-2">
                  {worn.map((piece) => (
                    <li key={piece._id} className="flex items-center gap-3">
                      <Photo
                        piece={piece}
                        className="size-14 shrink-0 rounded-xl"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {piece.name}
                        </span>
                        <span className="block text-sm text-mute">
                          {piece.type}
                        </span>
                      </span>
                      <button
                        type="button"
                        aria-label={`Take off ${piece.name}`}
                        onClick={() => toggle(piece._id)}
                        className={`${focusRing} grid size-9 place-items-center rounded-full text-mute hover:text-char`}
                      >
                        <X aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
                {saved ? (
                  <p className="flex items-center gap-2.5 rounded-full bg-sage/25 px-4 py-2.5 text-[15px] font-medium">
                    <span className="size-1.75 shrink-0 rounded-full bg-sage" />
                    <span className="truncate">Saved as {saved.name}</span>
                  </p>
                ) : (
                  <form onSubmit={save} className="grid gap-2">
                    <input
                      name="name"
                      required
                      maxLength={60}
                      aria-label="Outfit name"
                      placeholder="Name this outfit"
                      className={control}
                    />
                    <button
                      className={`${focusRing} h-12 rounded-full bg-char font-medium text-canvas`}
                    >
                      Save outfit
                    </button>
                    <p role="alert" className="text-[15px] font-medium">
                      {problem}
                    </p>
                  </form>
                )}
                <button
                  type="button"
                  onClick={() => setWornIds([])}
                  className={`${focusRing} justify-self-start rounded text-[15px] font-medium text-mute underline`}
                >
                  Take everything off
                </button>
              </>
            )}
          </aside>
        </div>
      </div>

      {editing && (
        <PieceForm
          piece={editing === 'new' ? undefined : editing}
          start={{ category: tab === 'outfits' ? 'tops' : tab, type }}
          onClose={() => setEditing(undefined)}
        />
      )}
    </main>
  );
}

// A piece's materials as a row of tufts; the blend itself is the label and the tooltip.
function Blend({ materials }: { materials: NonNullable<Piece['materials']> }) {
  const blend = materials
    .map(({ name, percent }) => (percent ? `${percent}% ${name}` : name))
    .join(', ');
  return (
    <span
      role="img"
      aria-label={blend}
      title={blend}
      className="ml-auto flex shrink-0 -space-x-1"
    >
      {materials.map(({ name }, i) => (
        <Fluff key={i} material={name} className="size-5" />
      ))}
    </span>
  );
}

// The photo sits beside the piece's name everywhere, so it carries no text of its own.
function Photo({ piece, className }: { piece: Piece; className: string }) {
  return piece.imageUrl ? (
    <img
      src={piece.imageUrl}
      alt=""
      loading="lazy"
      className={`${className} bg-stone/30 object-cover`}
    />
  ) : (
    <span className={`${className} block bg-stone/30`} />
  );
}

function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      className={`${surface} grid justify-items-center gap-3 rounded-4xl px-6 py-16 text-center`}
    >
      <CoatHanger className="size-10 text-mute" aria-hidden />
      <p className="text-xl font-semibold">{title}</p>
      {children}
    </div>
  );
}
