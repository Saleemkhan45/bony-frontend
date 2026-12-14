import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '@/shared/motion/scroll';
import { markIntroDone, whenSceneReady } from './introGate';

const SEEN_KEY = 'ms.introSeen';

/**
 * First-visit loader: a ring fills while the 3D scene warms up, then the screen
 * splits open like a curtain. Later visits in the same tab skip straight in.
 */
function IntroLoader() {
  const rootRef = useRef(null);
  const [skip] = useState(() => {
    try {
      return prefersReducedMotion() || sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      return true;
    }
  });
  const [gone, setGone] = useState(skip);

  useEffect(() => {
    if (skip) {
      markIntroDone();
      return undefined;
    }

    const root = rootRef.current;
    const counter = { value: 0 };
    const label = root.querySelector('[data-count]');
    const ring = root.querySelector('[data-ring]');
    const circumference = 2 * Math.PI * 46;
    const paint = () => {
      label.textContent = String(Math.round(counter.value)).padStart(3, '0');
      ring.style.strokeDashoffset = String(circumference * (1 - counter.value / 100));
    };
    document.documentElement.style.overflow = 'hidden';

    const timeout = new Promise((done) => window.setTimeout(done, 4500));
    const ctx = gsap.context(() => {
      gsap.to(counter, { value: 78, duration: 1.3, ease: 'power2.out', onUpdate: paint });
      Promise.race([Promise.all([whenSceneReady(), new Promise((done) => window.setTimeout(done, 1300))]), timeout]).then(() => {
        gsap
          .timeline({
            onComplete: () => {
              document.documentElement.style.overflow = '';
              try {
                sessionStorage.setItem(SEEN_KEY, '1');
              } catch {
                /* private mode: the loader will simply show again */
              }
              setGone(true);
            },
          })
          .to(counter, { value: 100, duration: 0.5, ease: 'power1.inOut', onUpdate: paint })
          .to('[data-loader-mark]', { scale: 0.6, opacity: 0, duration: 0.5, ease: 'power3.in' }, '+=0.1')
          .add(markIntroDone, '-=0.1')
          .to('[data-curtain="top"]', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<')
          .to('[data-curtain="bottom"]', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<');
      });
    }, root);

    return () => {
      ctx.revert();
      document.documentElement.style.overflow = '';
    };
  }, [skip]);

  if (gone) {
    return null;
  }

  return (
    <div ref={rootRef} className="fixed inset-0 z-[70]" role="status" aria-label="Loading MeetSphere">
      <div data-curtain="top" className="absolute inset-x-0 top-0 h-1/2 bg-void" />
      <div data-curtain="bottom" className="absolute inset-x-0 bottom-0 h-1/2 border-t border-daylight/20 bg-void" />
      <div data-loader-mark className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
        <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <circle
            data-ring
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#2EE6F0"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 46}
            strokeDashoffset={2 * Math.PI * 46}
            style={{ filter: 'drop-shadow(0 0 6px rgba(46,230,240,0.8))' }}
          />
        </svg>
        <span data-count className="absolute top-1/2 -translate-y-1/2 font-display text-sm font-medium tabular-nums tracking-[0.2em] text-white/80">
          000
        </span>
      </div>
    </div>
  );
}

export default IntroLoader;
