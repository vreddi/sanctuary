import { useEffect, useState } from 'react';
import { fetchVersion } from './fetch-version';
import { microfrontends } from './microfrontends';

const apps = [
  { label: 'Home', base: '/' },
  ...microfrontends.map(({ name, label }) => ({ label, base: `/${name}/` })),
];

// Devtools panel: asks every app which version it is running. In production each request reaches that app's own
// Worker, so this shows what is deployed, not what this bundle was built with.
export function Versions() {
  const [versions, setVersions] = useState<Record<string, string>>({});
  useEffect(() => {
    for (const { base } of apps)
      // Functional update: answers arrive in any order, each adds its own row.
      fetchVersion(base).then((version) =>
        setVersions((v) => ({ ...v, [base]: version })),
      );
  }, []);

  return (
    <div className="p-4">
      <dl className="w-fit min-w-64 divide-y divide-current/10 rounded-xl border border-current/15 px-4 font-mono text-sm">
        {apps.map(({ label, base }) => (
          <div key={base} className="flex justify-between gap-8 py-2">
            <dt className="opacity-70">
              {label} <span className="opacity-60">{base}</span>
            </dt>
            <dd>{versions[base] ?? '…'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
