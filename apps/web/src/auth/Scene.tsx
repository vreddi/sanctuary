import { useEffect, useRef, useState } from 'react';
import posterDark from './poster-dark.webp';
import posterLight from './poster-light.webp';
import type { SceneStep, createScene } from './diorama';

/**
 * The 3D sign-in scene, purely decorative. three.js loads after the page, so the form never waits for it.
 * Where WebGL cannot run (or would run in software) a still image stands in.
 */
export function Scene({
  step,
  placed,
  className,
}: {
  step: SceneStep;
  /** How many of the four blocks stand while an account is being created. */
  placed: number;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<ReturnType<typeof createScene>>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let made: ReturnType<typeof createScene> | undefined;
    let gone = false;
    import('./diorama')
      .then(({ createScene }) => {
        if (gone || !host.current) return;
        made = createScene(host.current);
        setScene(made);
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      made?.dispose();
    };
  }, []);

  useEffect(() => scene?.go(step, placed), [scene, step, placed]);

  return (
    <div ref={host} className={className} aria-hidden>
      {failed && (
        // shortcut: one still per theme whatever the step, draw one per step if the fallback proves common.
        <picture>
          <source srcSet={posterDark} media="(prefers-color-scheme: dark)" />
          <img src={posterLight} alt="" className="size-full object-cover" />
        </picture>
      )}
    </div>
  );
}
