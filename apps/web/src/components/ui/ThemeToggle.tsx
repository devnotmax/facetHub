import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Usar tema claro' : 'Usar tema oscuro'}
      title={isDark ? 'Usar tema claro' : 'Usar tema oscuro'}
      className={[
        'flex size-9 items-center justify-center rounded-lg text-foreground-muted transition',
        'hover:bg-muted hover:text-foreground',
        className,
      ].join(' ')}
    >
      {isDark ? (
        <Sun className="size-5" aria-hidden="true" />
      ) : (
        <Moon className="size-5" aria-hidden="true" />
      )}
    </button>
  );
}
