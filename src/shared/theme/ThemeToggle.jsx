import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Match device', icon: Monitor },
];

/** Compact button that cycles light → dark → device. */
export function ThemeCycleButton({ className = '' }) {
  const { theme, setTheme } = useTheme();
  const index = OPTIONS.findIndex((option) => option.value === theme);
  const current = OPTIONS[index === -1 ? 2 : index];
  const next = OPTIONS[(OPTIONS.indexOf(current) + 1) % OPTIONS.length];
  const Icon = current.icon;

  return (
    <button
      type="button"
      onClick={() => setTheme(next.value)}
      aria-label={`Theme: ${current.label}. Switch to ${next.label.toLowerCase()}.`}
      title={`Theme: ${current.label}`}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-[#2C3052] transition-[background-color,transform] duration-150 hover:bg-white active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet dark:text-[#D5D8EA] dark:hover:bg-white/10 ${className}`}
    >
      <Icon key={current.value} className="h-5 w-5 animate-[spinIn_300ms_ease-out] motion-reduce:animate-none" />
    </button>
  );
}

/** Three-way segmented control for settings pages. */
export function ThemeSegmentedControl() {
  const { theme, setTheme } = useTheme();

  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-2xl bg-haze p-1 dark:bg-white/[0.06]">
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const isActive = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => setTheme(value)}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet ${
              isActive
                ? 'bg-white text-midnight shadow-[0_1px_3px_rgba(21,23,47,0.15)] dark:bg-[#2A2E55] dark:text-white'
                : 'text-[#5A5F7D] hover:text-midnight dark:text-[#A9AECB] dark:hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
