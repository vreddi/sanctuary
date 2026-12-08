import { clerkMiddleware } from '@clerk/tanstack-react-start/server';
import { createCsrfMiddleware } from '@tanstack/react-start';

// Request middleware for every app's `createStart`.
// Start drops its default CSRF middleware once start.ts exists, so re-add it.
export const requestMiddleware = [
  createCsrfMiddleware({
    filter: (ctx) => ctx.handlerType === 'serverFn',
  }),
  clerkMiddleware(),
];
