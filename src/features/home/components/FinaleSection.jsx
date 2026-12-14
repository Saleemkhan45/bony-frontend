import { Video } from 'lucide-react';
import { useScrollProgress } from '@/shared/motion/scroll';

/**
 * Closing call to action over a 3D grid floor that rushes toward you,
 * with the headline rising out of the horizon as the section scrolls in.
 */
function FinaleSection({ onStart, isStarting }) {
  const ref = useScrollProgress({ mode: 'enter' });

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden bg-midnight px-5 pb-28 pt-32 text-white dark:bg-[#090B1C] sm:px-8 sm:pb-36 sm:pt-44"
      style={{ '--p': 0 }}
    >
      {/* Horizon glow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(91,75,245,0.55),transparent_65%)]"
        style={{ opacity: 'var(--p)' }}
      />
      {/* Grid floor */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[55%] [perspective:500px]">
        <div
          className="finale-grid absolute inset-x-[-50%] bottom-0 h-[200%] origin-bottom"
          style={{ transform: 'rotateX(68deg) translateZ(0)', opacity: 'calc(0.2 + var(--p) * 0.8)' }}
        />
      </div>
      {/* Sun rising on the horizon, below the text */}
      <div
        aria-hidden="true"
        className="absolute bottom-[12%] left-1/2 -z-10 h-24 w-48 overflow-hidden sm:h-32 sm:w-64"
        style={{ transform: 'translate3d(-50%, 0, 0)' }}
      >
        <div
          className="mx-auto h-48 w-48 rounded-full bg-daylight sm:h-64 sm:w-64"
          style={{
            transform: 'translate3d(0, calc((1 - var(--p)) * 100% + 8%), 0)',
            boxShadow: '0 0 120px 30px rgba(245, 180, 59, 0.35)',
          }}
        />
      </div>

      <div className="relative mx-auto max-w-[1180px] text-center">
        <h2
          className="mx-auto max-w-[14ch] font-display text-[44px] font-bold leading-[0.98] tracking-[-0.045em] sm:text-[72px] lg:text-[92px]"
          style={{
            transform: 'perspective(800px) rotateX(calc((1 - var(--p)) * 40deg)) translate3d(0, calc((1 - var(--p)) * 80px), 0)',
            opacity: 'var(--p)',
            transformOrigin: '50% 100%',
          }}
        >
          Your next client call is one link away.
        </h2>
        <div style={{ opacity: 'clamp(0, (var(--p) - 0.5) * 2, 1)', transform: 'translate3d(0, calc((1 - var(--p)) * 40px), 0)' }}>
          <button
            type="button"
            onClick={onStart}
            disabled={isStarting}
            className="group mt-10 inline-flex h-16 items-center gap-3 rounded-2xl bg-daylight px-8 text-lg font-semibold text-midnight shadow-[0_20px_50px_-15px_rgba(245,180,59,0.7)] transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[0_28px_60px_-15px_rgba(245,180,59,0.85)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-midnight disabled:cursor-wait disabled:opacity-70"
          >
            <Video className="h-6 w-6 transition-transform group-hover:scale-110" />
            Start a meeting
          </button>
          <p className="mt-4 text-sm text-white/55">Free. No sign-up. Works on any phone.</p>
        </div>
      </div>
    </section>
  );
}

export default FinaleSection;
