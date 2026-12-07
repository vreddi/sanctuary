export const domains = [
  'health',
  'fitness',
  'tasks',
  'goals',
  'wardrobe',
] as const;
export type Domain = (typeof domains)[number];

// Sets --accent for the subtree; components paint with bg-(--accent) / text-(--accent).
export const domainAccent: Record<Domain, string> = {
  health: '[--accent:var(--color-health)]',
  fitness: '[--accent:var(--color-fitness)]',
  tasks: '[--accent:var(--color-tasks)]',
  goals: '[--accent:var(--color-goals)]',
  wardrobe: '[--accent:var(--color-wardrobe)]',
};
