import { useRef } from 'react';
import { prefersReducedMotion } from './scroll';

/**
 * Card that leans toward the pointer in 3D, with a soft light following the cursor.
 * Mouse and pen only; touch scrolling is left alone.
 */
function TiltCard({ as: Tag = 'div', max = 10, className = '', children, ...rest }) {
  const ref = useRef(null);
  const frameRef = useRef(0);

  function handlePointerMove(event) {
    if (event.pointerType === 'touch' || prefersReducedMotion()) {
      return;
    }
    const element = ref.current;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      element.style.setProperty('--rx', `${((0.5 - y) * max).toFixed(2)}deg`);
      element.style.setProperty('--ry', `${((x - 0.5) * max).toFixed(2)}deg`);
      element.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      element.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      element.style.setProperty('--glow', '1');
    });
  }

  function handlePointerLeave() {
    const element = ref.current;
    cancelAnimationFrame(frameRef.current);
    element.style.setProperty('--rx', '0deg');
    element.style.setProperty('--ry', '0deg');
    element.style.setProperty('--glow', '0');
  }

  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-card ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default TiltCard;
