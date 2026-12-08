import { createStart } from '@tanstack/react-start';
import { requestMiddleware } from '@sanctuary/web-shell/start';

export const startInstance = createStart(() => ({ requestMiddleware }));
