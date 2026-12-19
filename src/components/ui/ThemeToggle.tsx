import { Moon, Sun } from 'lucide-react';
import { Theme } from '../../hooks/useTheme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
  className?: string;
}

export default function ThemeToggle({ theme, onToggle, className = '' }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`relative grid place-items-center w-9 h-9 rounded-full border border-outline-variant bg-surface-container-low text-on-surface-variant transition-all hover:text-primary hover:border-primary/40 active:scale-90 cursor-pointer ${className}`}
    >
      <Sun
        className={`w-[18px] h-[18px] absolute transition-all duration-300 ${
          isDark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
        }`}
        aria-hidden="true"
      />
      <Moon
        className={`w-[18px] h-[18px] absolute transition-all duration-300 ${
          isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
        }`}
        aria-hidden="true"
      />
    </button>
  );
}
