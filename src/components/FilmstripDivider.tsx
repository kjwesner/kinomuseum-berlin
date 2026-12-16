import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface FilmstripDividerProps {
  direction?: 'left' | 'right';
}

export function FilmstripDivider({ direction = 'left' }: FilmstripDividerProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !trackRef.current) return;

    const el = trackRef.current;
    const fromX = direction === 'left' ? -120 : -240;
    const toX = direction === 'left' ? -240 : -120;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { x: fromX },
        {
          x: toX,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );
    }, trackRef);

    return () => ctx.revert();
  }, [direction]);

  return (
    <div className="filmstrip-divider" aria-hidden="true">
      <div className="filmstrip-divider__track" ref={trackRef}>
        {Array.from({ length: 140 }).map((_, i) => (
          <span key={i} className="filmstrip-divider__hole" />
        ))}
      </div>
    </div>
  );
}
