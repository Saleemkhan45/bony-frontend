import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export const MEETING_SHORTCUTS = [
  { keys: ['M'], action: 'Turn microphone on or off' },
  { keys: ['V'], action: 'Turn camera on or off' },
  { keys: ['H'], action: 'Raise or lower your hand' },
  { keys: ['C'], action: 'Open or close chat' },
  { keys: ['P'], action: 'Open or close people' },
  { keys: ['L'], action: 'Switch grid and speaker layout' },
  { keys: ['1', '–', '6'], action: 'Send a reaction' },
  { keys: ['?'], action: 'Show these shortcuts' },
];

function ShortcutsDialog({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previouslyFocused = document.activeElement;
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[420px] animate-[popIn_180ms_ease-out] rounded-t-[28px] bg-[#0B1027]/95 p-6 text-white shadow-2xl sm:rounded-[28px]">
        <div className="flex items-center justify-between">
          <h2 id="shortcuts-title" className="font-display text-2xl font-bold tracking-[-0.02em]">
            Keyboard shortcuts
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-white/55 hover:bg-white/[0.06]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="mt-4 divide-y divide-white/10">
          {MEETING_SHORTCUTS.map((shortcut) => (
            <li key={shortcut.action} className="flex items-center justify-between gap-4 py-2.5 text-[15px]">
              <span>{shortcut.action}</span>
              <span className="flex shrink-0 items-center gap-1">
                {shortcut.keys.map((key) =>
                  key === '–' ? (
                    <span key={key} className="text-white/55">
                      to
                    </span>
                  ) : (
                    <kbd
                      key={key}
                      className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-md border border-white/10 bg-white/[0.06] px-1.5 font-sans text-[13px] font-semibold"
                    >
                      {key}
                    </kbd>
                  ),
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ShortcutsDialog;
