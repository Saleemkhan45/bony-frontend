import { useScrollProgress } from '@/shared/motion/scroll';

/** A statement whose words light up one by one as it scrolls through the screen. */
function ScrollFillText({ text }) {
  const ref = useScrollProgress({ mode: 'through' });
  const words = text.split(' ');

  return (
    <section ref={ref} className="px-5 py-24 sm:px-8 sm:py-36" style={{ '--p': 0 }}>
      <p className="mx-auto max-w-[1180px] font-display text-[38px] font-bold leading-[1.08] tracking-[-0.04em] sm:text-[64px] lg:text-[84px]">
        {words.map((word, index) => {
          // Words fill between 20% and 65% of the section's trip through the viewport.
          const start = 0.2 + (index / words.length) * 0.45;
          return (
            <span
              key={`${word}-${index}`}
              className="inline-block text-midnight transition-none dark:text-white"
              style={{
                opacity: `calc(0.14 + clamp(0, (var(--p) - ${start.toFixed(3)}) * 18, 1) * 0.86)`,
                transform: `translate3d(0, calc((1 - clamp(0, (var(--p) - ${start.toFixed(3)}) * 18, 1)) * 0.12em), 0)`,
              }}
            >
              {word}
              {index < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </p>
    </section>
  );
}

export default ScrollFillText;
