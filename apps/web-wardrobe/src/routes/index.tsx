import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-8">
      <h1 className="text-4xl font-semibold">Wardrobe</h1>
      <p>Your clothes and outfits.</p>
    </main>
  );
}
