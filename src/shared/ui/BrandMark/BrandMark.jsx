/**
 * The "bony" wordmark: lowercase display type with a small daylight dot,
 * a nod to the sun moving across time zones.
 */
function BrandMark({ tone = 'dark', className = '' }) {
  const textColor = tone === 'light' ? 'text-white' : 'text-midnight';

  return (
    <a
      href="/"
      aria-label="Bony home"
      className={`inline-flex items-baseline rounded-md font-display text-[28px] font-extrabold leading-none tracking-[-0.04em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet ${textColor} ${className}`}
    >
      bony
      <span className="ml-[3px] inline-block h-[9px] w-[9px] rounded-full bg-daylight" aria-hidden="true" />
    </a>
  );
}

export default BrandMark;
