// `pnpm release [bump] [-m message]`: version every app this branch changes, then apply it to package.json and CHANGELOG.md.
// `pnpm release --check` (CI): fail if a changed app still has the version it has on the base branch.
// Both use "affected" rather than Nx's default "touched", so a shared-package change bumps every app it redeploys.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const apps = JSON.parse(
  execSync('pnpm nx show projects --affected -p "apps/*" --json', {
    encoding: 'utf8',
  }),
);

if (process.argv[2] === '--check') {
  const base = process.env.NX_BASE ?? 'main';
  const versionAt = (file, ref) => {
    try {
      return JSON.parse(
        execSync(`git show ${ref}:${file}`, {
          encoding: 'utf8',
          stdio: 'pipe',
        }),
      ).version;
    } catch {
      return undefined; // the app is new on this branch
    }
  };
  const unbumped = readdirSync('apps')
    .map((dir) => `apps/${dir}/package.json`)
    .filter((file) => {
      const { name, version } = JSON.parse(readFileSync(file, 'utf8'));
      return apps.includes(name) && version === versionAt(file, base);
    });
  for (const file of unbumped)
    console.log(
      `::error file=${file}::This app changed but its version did not. Run pnpm release.`,
    );
  process.exit(unbumped.length ? 1 : 0);
}

if (apps.length === 0) {
  console.log('No app changed on this branch, nothing to version.');
  process.exit(0);
}
const args = process.argv
  .slice(2)
  .map((a) => JSON.stringify(a))
  .join(' ');
run(
  `pnpm nx release plan ${args} --projects=${apps.join(',')} --only-touched=false`,
);
run('pnpm nx release --skip-publish');
// Nx writes changelogs without a final newline, which fmt:check rejects.
run('pnpm exec oxfmt "apps/*/CHANGELOG.md"');
