import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSiteContent } from '../context/SiteContentContext';

gsap.registerPlugin(ScrollTrigger);

/**
 * Zentrale analoge Kino-Bewegungschoreografie für Unterseiten & Scroll-Fortschrittsleiste.
 * Respektiert prefers-reduced-motion und pausiert automatisch im Admin-Studio-Modus.
 */
export function PageMotionController() {
  const { pathname } = useLocation();
  const { studioEditMode } = useSiteContent();
  const barRef = useRef<HTMLDivElement>(null);

  // 1. 2px Kinorot Scroll-Fortschrittslinie
  useEffect(() => {
    if (studioEditMode) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const updateBar = () => {
      rafId = 0;
      if (!barRef.current) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      barRef.current.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBar);
    };

    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname, studioEditMode]);

  // 2. Redaktionelle GSAP Scroll-Reveals für alle Unterseiten (HomePage hat eigene Choreografie)
  useEffect(() => {
    if (studioEditMode || pathname === '/') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mainEl = document.getElementById('main-content');
    if (!mainEl) return;

    const timer = window.setTimeout(() => {
      const ctx = gsap.context(() => {
        // Masthead-Eingang
        const mastTitle = mainEl.querySelector('.page-masthead__title');
        const mastLead = mainEl.querySelector('.page-masthead__lead');
        if (mastTitle) {
          gsap.from(mastTitle, {
            y: 26,
            opacity: 0,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }
        if (mastLead) {
          gsap.from(mastLead, {
            y: 16,
            opacity: 0,
            duration: 0.65,
            delay: 0.14,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          });
        }

        // Rote Pinselstriche zeichnen sich von links nach rechts
        gsap.utils.toArray<HTMLElement>('.red-stroke').forEach((stroke) => {
          gsap.from(stroke, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: stroke,
              start: 'top 88%',
              once: true,
            },
          });
        });

        // Redaktionelle Blöcke & Archiv-Einträge
        const revealSelectors =
          '.archive-entry, .exhibition-archive-row, .chronicle-item, .history-chapter, .ticket-box, .notice-box';
        gsap.utils.toArray<HTMLElement>(revealSelectors).forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.68,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });

        // Sanfter Parallax-Effekt auf den großen Jahreszahlen der Kinogeschichte
        const mm = gsap.matchMedia();
        mm.add('(min-width: 900px)', () => {
          gsap.utils.toArray<HTMLElement>('.history-chapter__year').forEach((yr) => {
            gsap.to(yr, {
              y: -32,
              ease: 'none',
              scrollTrigger: {
                trigger: yr.closest('.history-chapter') || yr,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.7,
              },
            });
          });
        });
      }, mainEl);

      // Cleanup wird im äußeren Return referenziert
      (mainEl as HTMLElement & { __kmbMotionCtx?: gsap.Context }).__kmbMotionCtx = ctx;
    }, 30);

    return () => {
      window.clearTimeout(timer);
      const holder = mainEl as HTMLElement & { __kmbMotionCtx?: gsap.Context };
      holder.__kmbMotionCtx?.revert();
      delete holder.__kmbMotionCtx;
    };
  }, [pathname, studioEditMode]);

  if (studioEditMode) return null;
  return <div ref={barRef} className="cinema-scroll-bar" aria-hidden="true" />;
}
