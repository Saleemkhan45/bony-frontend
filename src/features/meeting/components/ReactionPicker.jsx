import { useEffect, useRef, useState } from 'react';
import { SmilePlus } from 'lucide-react';

export const REACTION_EMOJIS = [
  { emoji: '\u{1F44D}', label: 'Thumbs up' },
  { emoji: '\u{2764}\u{FE0F}', label: 'Heart' },
  { emoji: '\u{1F602}', label: 'Laugh' },
  { emoji: '\u{1F62E}', label: 'Surprised' },
  { emoji: '\u{1F44F}', label: 'Clap' },
  { emoji: '\u{1F389}', label: 'Celebrate' },
];

function ReactionPicker({ onSendReaction }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="group relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Send a reaction"
        aria-expanded={isOpen}
        className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition-[background-color,transform] duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b80ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#15172F] md:h-11 md:w-11 lg:h-12 lg:w-12 ${
          isOpen ? 'bg-[#c9c3ff] text-[#1b1464]' : 'bg-[#262A4D] text-white hover:bg-[#30355C]'
        }`}
      >
        <SmilePlus className="h-5 w-5" />
      </button>

      {isOpen ? (
        <div
          role="menu"
          aria-label="Reactions"
          className="absolute bottom-[calc(100%+12px)] left-1/2 z-50 flex -translate-x-1/2 animate-[popIn_160ms_ease-out] gap-1 rounded-full bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)]"
        >
          {REACTION_EMOJIS.map(({ emoji, label }) => (
            <button
              key={emoji}
              type="button"
              role="menuitem"
              aria-label={label}
              title={label}
              onClick={() => onSendReaction?.(emoji)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[24px] leading-none transition-transform duration-150 hover:-translate-y-0.5 hover:scale-110 hover:bg-[#EEF0F7] active:scale-95"
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default ReactionPicker;
