import { createFileRoute } from '@tanstack/react-router';
import { Card, Stat, StatBar } from '@sanctuary/react-core';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-8">
      <header className="flex items-end justify-between">
        <h1 className="text-4xl font-semibold">Character</h1>
        <Stat label="Level" value={12} />
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Health" domain="health">
          <StatBar label="Sleep" value={7} max={8} domain="health" />
        </Card>
        <Card title="Fitness" domain="fitness">
          <StatBar label="Workouts" value={3} max={5} domain="fitness" />
        </Card>
      </div>
    </main>
  );
}
