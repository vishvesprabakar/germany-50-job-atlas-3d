import { useEffect, useRef, useState } from 'react';

export function MagneticCursor({ reducedMotion, isCoarse }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reducedMotion || isCoarse) return undefined;

    document.body.classList.add('cursor-enhanced');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      const interactive = e.target.closest('a, button, [data-cursor]');
      if (interactive) {
        setActive(true);
        setLabel(interactive.getAttribute('data-cursor') || '');
      } else {
        setActive(false);
        setLabel('');
      }
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      document.body.classList.remove('cursor-enhanced');
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, isCoarse]);

  if (reducedMotion || isCoarse) return null;

  return (
    <>
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[90] h-1.5 w-1.5 rounded-full bg-brass"
      />
      <div
        ref={ringRef}
        className={`pointer-events-none fixed left-0 top-0 z-[89] rounded-full border transition-[width,height,border-color] duration-200 ${
          active ? 'h-10 w-10 border-brass/75' : 'h-7 w-7 border-alabaster/28'
        }`}
      >
        {label && (
          <span className="absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded-full border border-brass/35 bg-obsidian/85 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-brass">
            {label}
          </span>
        )}
      </div>
    </>
  );
}
