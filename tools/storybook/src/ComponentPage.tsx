import {
  Controls,
  Description,
  Markdown,
  Primary,
  Stories,
  Subtitle,
  Title,
} from '@storybook/addon-docs/blocks';
import { useId, useState } from 'react';

const tabs = ['Overview', 'Code', 'Changelog'] as const;

export type ComponentPageProps = {
  /** Name of the package the component ships in. */
  packageName?: string;
  /** Markdown for the Code tab: how to install and use the package. */
  readme?: string;
  /** Markdown for the Changelog tab. */
  changelog?: string;
};

/** The one Storybook page a component gets: every story, how to use the package, and what changed. */
export function ComponentPage({
  packageName,
  readme,
  changelog,
}: ComponentPageProps) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview');
  const id = useId();

  return (
    <>
      {packageName && (
        <p className="sb-unstyled m-0 mb-2 font-mono text-xs tracking-widest text-(--accent)">
          {packageName}
        </p>
      )}
      <Title />
      <Subtitle />
      <Description />

      <div
        role="tablist"
        aria-label="Component documentation"
        className="sb-unstyled mt-6 mb-8 flex gap-1 border-b border-ink-800"
        onKeyDown={(event) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!step) return;
          const next = (tabs.indexOf(tab) + step + tabs.length) % tabs.length;
          setTab(tabs[next]);
          (event.currentTarget.children[next] as HTMLElement).focus();
        }}
      >
        {tabs.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${id}${name}-tab`}
            aria-selected={tab === name}
            aria-controls={`${id}${name}-panel`}
            tabIndex={tab === name ? 0 : -1}
            className={`-mb-px cursor-pointer border-b-2 px-4 py-2 font-mono text-xs font-semibold tracking-widest uppercase transition focus-visible:outline-2 focus-visible:outline-(--accent) ${
              tab === name
                ? 'border-(--accent) text-ink-100'
                : 'border-transparent text-ink-400 hover:text-ink-100'
            }`}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${id}${tab}-panel`}
        aria-labelledby={`${id}${tab}-tab`}
      >
        {tab === 'Overview' && (
          <>
            <Primary />
            <Controls />
            <Stories includePrimary={false} />
          </>
        )}
        {tab === 'Code' && (
          <Markdown>
            {readme ?? 'This package has no `README.md` yet.'}
          </Markdown>
        )}
        {tab === 'Changelog' && (
          <Markdown>
            {changelog ?? 'This package has no `CHANGELOG.md` yet.'}
          </Markdown>
        )}
      </div>
    </>
  );
}
