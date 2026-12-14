import { Link } from 'react-router-dom';

const TONE_CLASSES = {
  auto: 'text-midnight dark:text-white',
  dark: 'text-midnight',
  light: 'text-white',
};

/**
 * The "bony" wordmark: lowercase display type with a small daylight dot,
 * a nod to the sun moving across time zones.
 */
function BrandMark({ tone = 'auto', className = '' }) {
  return (
    <Link
      to="/"
      aria-label="Bony home"
      className={`inline-flex items-baseline rounded-md font-display text-[28px] font-extrabold leading-none tracking-[-0.04em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet ${
        TONE_CLASSES[tone] ?? TONE_CLASSES.auto
      } ${className}`}
    >
      bony
      <span className="ml-[3px] inline-block h-[9px] w-[9px] rounded-full bg-daylight" aria-hidden="true" />
    </Link>
  );
}

export default BrandMark;
