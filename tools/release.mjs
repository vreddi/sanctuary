// `pnpm release [bump] [-m message]`: version every app this branch changes, then apply it to package.json and CHANGELOG.md.
// `pnpm release --check` (CI): fail if a changed app still has the version it has on the base branch.
// Both use "affected" rather than Nx's default "touched", so a shared-package change bumps every app it redeploys.
import { execFileSync, execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// Affected apps whose manifest still has the version it has on the base branch (baseVersion: undefined for a new app).
export const unbumped = (manifests, affected, baseVersion) =>
  manifests.filter(
    ({ file, name, version }) =>
      affected.includes(name) && version === baseVersion(file),
  );

if (import.meta.main) {
  const nxBin = createRequire(import.meta.url).resolve('nx/bin/nx.js');
  // No shell in between, so arguments such as a changelog message reach Nx exactly as typed.
  const nx = (args, options) =>
    execFileSync(process.execPath, [nxBin, ...args], options);
  const affected = JSON.parse(
    nx(['show', 'projects', '--affected', '-p', 'apps/*', '--json'], {
      encoding: 'utf8',
    }),
  );

  if (process.argv[2] === '--check') {
    const base = process.env.NX_BASE ?? 'main';
    const manifests = readdirSync('apps').map((dir) => {
      const file = `apps/${dir}/package.json`;
      return { file, ...JSON.parse(readFileSync(file, 'utf8')) };
    });
    const baseVersion = (file) => {
      try {
        return JSON.parse(
          execFileSync('git', ['show', `${base}:${file}`], {
            encoding: 'utf8',
            stdio: 'pipe',
          }),
        ).version;
      } catch {
        return undefined; // the app is new on this branch
      }
    };
    const stale = unbumped(manifests, affected, baseVersion);
    for (const { file } of stale)
      console.log(
        `::error file=${file}::This app changed but its version did not. Run pnpm release.`,
      );
    process.exit(stale.length ? 1 : 0);
  }

  if (affected.length === 0) {
    console.log('No app changed on this branch, nothing to version.');
    process.exit(0);
  }
  nx(
    [
      'release',
      'plan',
      ...process.argv.slice(2),
      `--projects=${affected.join(',')}`,
      '--only-touched=false',
    ],
    { stdio: 'inherit' },
  );
  nx(['release', '--skip-publish'], { stdio: 'inherit' });
  // Nx writes changelogs without a final newline, which fmt:check rejects.
  execSync('pnpm exec oxfmt "apps/*/CHANGELOG.md"', { stdio: 'inherit' });
}
