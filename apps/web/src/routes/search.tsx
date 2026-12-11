import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/search')({ component: Search });

function Search() {
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-8">
      <h1 className="text-4xl font-semibold">Search</h1>
      <p>Search across your wardrobe, fitness, tasks and food.</p>
    </main>
  );
}
