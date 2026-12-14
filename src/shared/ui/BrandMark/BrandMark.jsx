import { Link } from 'react-router-dom';

const TONE_CLASSES = {
  auto: 'text-midnight dark:text-white',
  dark: 'text-midnight',
  light: 'text-white',
};

/** The MeetSphere orb: a glowing sphere crossed by an orbit, the shape the home page's 3D scene ends on. */
export function SphereGlyph({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="ms-orb" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#E8FDFF" />
          <stop offset="35%" stopColor="#2EE6F0" />
          <stop offset="75%" stopColor="#4F6BFF" />
          <stop offset="100%" stopColor="#2A1F7A" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="9" fill="url(#ms-orb)" />
      <ellipse cx="16" cy="16" rx="14.5" ry="5.2" fill="none" stroke="currentColor" strokeOpacity="0.85" strokeWidth="1.4" transform="rotate(-24 16 16)" />
    </svg>
  );
}

function BrandMark({ tone = 'auto', className = '' }) {
  return (
    <Link
      to="/"
      aria-label="MeetSphere home"
      className={`inline-flex items-center gap-2 rounded-md font-display text-[21px] font-semibold leading-none tracking-[-0.03em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet ${
        TONE_CLASSES[tone] ?? TONE_CLASSES.auto
      } ${className}`}
    >
      <SphereGlyph />
      MeetSphere
    </Link>
  );
}

export default BrandMark;
