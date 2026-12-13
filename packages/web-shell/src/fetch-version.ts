// Asks the app mounted at `base` which version it runs (it serves <base>version.json, see vite.ts).
// Never rejects: a missing, failing or garbled answer reads as 'unreachable'.
export const fetchVersion = (base: string): Promise<string> =>
  fetch(`${base}version.json`, { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then(({ version }: { version?: unknown }) =>
      typeof version === 'string' ? version : Promise.reject(),
    )
    .catch(() => 'unreachable');
