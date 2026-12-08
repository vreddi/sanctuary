import { createRootRoute } from '@tanstack/react-router';
import { RootDocument, shellHead } from '@sanctuary/web-shell';

import appCss from '../styles.css?url';

export const Route = createRootRoute({
  head: () => shellHead('Wardrobe · Sanctuary', appCss),
  shellComponent: RootDocument,
});
