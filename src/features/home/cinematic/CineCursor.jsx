import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '@/shared/motion/scroll';

const INTERACTIVE = 'a, button, [role="button"], summary, label';

/**
 * A light-trail cursor for mouse users: a sharp dot plus a lagging halo that
 * swells over anything clickable. Touch screens and reduced motion keep the normal pointer.
 */
function CineCursor() {
  const dotRef = useRef(null);
  const haloRef = useRef(null);
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion(),
  );

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    const html = document.documentElement;
    html.classList.add('ms-cursor-on');
    const dot = dotRef.current;
    const halo = haloRef.current;
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
    const haloX = gsap.quickTo(halo, 'x', { duration: 0.55, ease: 'power3.out' });
    const haloY = gsap.quickTo(halo, 'y', { duration: 0.55, ease: 'power3.out' });
    let hovering = false;
    let visible = false;

    function handleMove(event) {
      if (!visible) {
        visible = true;
        gsap.to([dot, halo], { opacity: 1, duration: 0.3 });
      }
      dotX(event.clientX);
      dotY(event.clientY);
      haloX(event.clientX);
      haloY(event.clientY);
      const over = Boolean(event.target.closest?.(INTERACTIVE));
      if (over !== hovering) {
        hovering = over;
        gsap.to(halo, { scale: over ? 1.9 : 1, backgroundColor: over ? 'rgba(46,230,240,0.12)' : 'rgba(46,230,240,0)', duration: 0.35, ease: 'power3.out' });
        gsap.to(dot, { scale: over ? 0 : 1, duration: 0.25 });
      }
    }
    function handleLeave() {
      visible = false;
      gsap.to([dot, halo], { opacity: 0, duration: 0.3 });
    }
    function handleDown() {
      gsap.to(halo, { scale: hovering ? 1.6 : 0.8, duration: 0.15 });
    }
    function handleUp() {
      gsap.to(halo, { scale: hovering ? 1.9 : 1, duration: 0.3 });
    }

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);
    return () => {
      html.classList.remove('ms-cursor-on');
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      gsap.killTweensOf([dot, halo]);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[80]" aria-hidden="true">
      <div
        ref={haloRef}
        className="absolute -left-5 -top-5 h-10 w-10 rounded-full border border-daylight/60 opacity-0 shadow-[0_0_24px_rgba(46,230,240,0.35)]"
      />
      <div ref={dotRef} className="absolute -left-[3px] -top-[3px] h-1.5 w-1.5 rounded-full bg-white opacity-0 shadow-[0_0_10px_#2EE6F0]" />
    </div>
  );
}

export default CineCursor;
