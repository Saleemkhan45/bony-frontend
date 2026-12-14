import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './scroll';

const VARIANTS = {
  rise: 'translate3d(0, 48px, 0)',
  tilt: 'perspective(900px) rotateX(18deg) translate3d(0, 60px, -40px)',
  left: 'translate3d(-56px, 0, 0)',
  right: 'translate3d(56px, 0, 0)',
  zoom: 'scale(0.92)',
};

/**
 * Plays an entrance once when the element scrolls into view.
 * `delay` (ms) staggers siblings. Content is visible straight away with reduced motion or without JS.
 */
function Reveal({ as: Tag = 'div', variant = 'rise', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null);
  const [isShown, setIsShown] = useState(prefersReducedMotion);

  useEffect(() => {
    if (isShown || !ref.current) {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [isShown]);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: isShown ? 1 : 0,
        transform: isShown ? 'none' : VARIANTS[variant] ?? VARIANTS.rise,
        transformOrigin: '50% 100%',
        transition: `opacity 800ms cubic-bezier(.2,.8,.2,1) ${delay}ms, transform 1000ms cubic-bezier(.2,.8,.2,1) ${delay}ms`,
        willChange: isShown ? 'auto' : 'opacity, transform',
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Reveal;
