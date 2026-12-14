import { useEffect, useRef, useState } from 'react';
import { GraduationCap, LayoutGrid, PanelsTopLeft } from 'lucide-react';

export const LAYOUT_OPTIONS = [
  { id: 'class', label: 'Classroom', description: 'Teacher or presenter big, class beside', icon: GraduationCap },
  { id: 'grid', label: 'Gallery', description: 'Everyone the same size', icon: LayoutGrid },
  { id: 'speaker', label: 'Speaker', description: 'Whoever is talking, big', icon: PanelsTopLeft },
];

/** Layout switcher for the call: a button that opens a small menu of the three layouts. */
function LayoutPicker({ layoutMode, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const current = LAYOUT_OPTIONS.find((option) => option.id === layoutMode) ?? LAYOUT_OPTIONS[0];
  const CurrentIcon = current.icon;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handlePointer = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKey = (event) => event.key === 'Escape' && setIsOpen(false);
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Layout: ${current.label}`}
        title={`Layout: ${current.label}`}
        className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-daylight md:h-11 md:w-11 lg:h-12 lg:w-12 ${
          isOpen ? 'bg-white/[0.13] text-white' : 'text-white hover:bg-white/10'
        }`}
      >
        <CurrentIcon className="h-5 w-5" />
      </button>
      {isOpen ? (
        <div
          role="menu"
          aria-label="Choose a layout"
          className="absolute bottom-[calc(100%+12px)] right-0 z-50 w-[260px] animate-[chatIn_200ms_ease-out] rounded-2xl border border-white/10 bg-[#0B1027]/95 p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
        >
          {LAYOUT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isActive = option.id === layoutMode;
            return (
              <button
                key={option.id}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => {
                  onSelect?.(option.id);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  isActive ? 'bg-daylight/10' : 'hover:bg-white/[0.06]'
                }`}
              >
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isActive ? 'bg-daylight text-void' : 'bg-white/[0.06] text-white/70'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className={`block text-[14px] font-semibold ${isActive ? 'text-daylight' : 'text-white'}`}>{option.label}</span>
                  <span className="block text-[12px] text-white/50">{option.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default LayoutPicker;
