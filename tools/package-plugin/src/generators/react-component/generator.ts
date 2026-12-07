import {
  generateFiles,
  installPackagesTask,
  names,
  type Tree,
} from '@nx/devkit';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import type { ReactComponentGeneratorSchema } from './schema.d.ts';

export async function reactComponentGenerator(
  tree: Tree,
  options: ReactComponentGeneratorSchema,
) {
  const { className, fileName } = names(options.name);
  const projectRoot = `packages/react-components/${fileName}`;
  if (tree.exists(projectRoot))
    throw new Error(`${projectRoot} already exists.`);

  generateFiles(tree, join(import.meta.dirname, 'files'), projectRoot, {
    className,
    fileName,
    tmpl: '',
  });

  return () => {
    // Links the new workspace package so apps can depend on it.
    installPackagesTask(tree, true);
    // Long component names wrap differently, so format the output instead of the templates.
    execSync(`pnpm exec oxfmt ${projectRoot}`, {
      cwd: tree.root,
      stdio: 'inherit',
    });
  };
}

export default reactComponentGenerator;
