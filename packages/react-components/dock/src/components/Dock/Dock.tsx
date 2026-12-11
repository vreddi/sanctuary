import type { Icon } from '@phosphor-icons/react';
import { cx } from '@sanctuary/react-core';

export type DockItem = { href: string; label: string; icon: Icon };

export type DockProps = {
  items: readonly DockItem[];
  /** href of the item for the page being shown. */
  current?: string;
  className?: string;
};

// Plain <a> links: the shell's apps are separate routers, so each item is a full page load.
export function Dock({ items, current, className }: DockProps) {
  return (
    <nav aria-label="Main" className={className}>
      <ul className="flex rounded-full bg-ink-800/60 p-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] ring-1 ring-white/10 backdrop-blur-xl">
        {items.map(({ href, label, icon: ItemIcon }) => {
          const active = href === current;
          return (
            <li key={href}>
              <a
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'group flex w-13 flex-col items-center gap-1 rounded-full py-2 text-[10px] font-medium transition-colors sm:w-18 sm:text-xs',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)',
                  active ? 'text-ink-100' : 'text-ink-400 hover:text-ink-100',
                )}
              >
                <ItemIcon
                  aria-hidden
                  weight={active ? 'fill' : 'regular'}
                  className="size-6 transition-transform duration-200 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-110 motion-safe:group-active:scale-95 sm:size-7"
                />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
