import { useEffect, useState } from 'react';
import { DOCUMENT_META } from '../data/jobAtlasData.js';

export function Preloader({ ready, reducedMotion, onDone }) {
  const [percent, setPercent] = useState(reducedMotion ? 100 : 0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      onDone();
      return undefined;
    }

    let frameId;
    let timerId;
    let current = 0;
    const step = () => {
      const target = ready ? 100 : 86;
      current += (target - current) * (ready ? 0.14 : 0.045) + (ready ? 0.8 : 0.25);
      if (current >= 100 && ready) {
        setPercent(100);
        setExiting(true);
        timerId = setTimeout(() => onDone(), 520);
        return;
      }
      setPercent(Math.min(Math.floor(current), ready ? 100 : 94));
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
    };
  }, [ready, reducedMotion, onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian transition-opacity duration-500 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-16 w-16 items-center justify-center border border-brass/70 bg-forest/15">
          <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none" aria-hidden="true">
            <path d="M20 4L34 20L20 36L6 20L20 4Z" stroke="#38a173" strokeWidth="1.8" />
            <path d="M20 12L26.5 20L20 28L13.5 20L20 12Z" fill="#d8b878" />
          </svg>
        </div>

        <div className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-sageMuted">
            Spatial Career Atlas
          </p>
          <p className="mt-2 font-display text-xl italic text-alabaster/90">
            {DOCUMENT_META.title}
          </p>
        </div>

        <div className="w-52">
          <div className="h-[1px] w-full overflow-hidden bg-alabaster/15">
            <div
              className="h-full bg-gradient-to-r from-emeraldGlow to-brass transition-all duration-150 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-2.5 flex justify-between font-mono text-[10px] tracking-[0.2em] text-sageMuted">
            <span>INITIALIZING WEBGL</span>
            <span className="text-brass">{String(percent).padStart(2, '0')}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
