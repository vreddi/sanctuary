// Micro-frontends mounted under the web app's origin (app folder: apps/web-<name>). `name` must match the app's Vite `base`
// and `port` its Vite `server.port`.
export const microfrontends = [
  { name: 'wardrobe', label: 'Wardrobe', port: 3001 },
  { name: 'fitness', label: 'Fitness', port: 3002 },
  { name: 'tasks', label: 'Tasks', port: 3003 },
  { name: 'food', label: 'Food', port: 3004 },
] as const;
