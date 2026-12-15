import type { DemoRole } from '@/lib/mock-data';

interface DemoRoleToggleProps {
  role: DemoRole;
  onChangeRole: (role: DemoRole) => void;
}

export function DemoRoleToggle({ role, onChangeRole }: DemoRoleToggleProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-2xl border border-border bg-surface/95 p-1.5 shadow-lg backdrop-blur-sm">
      <span className="hidden px-2 text-xs font-semibold text-foreground-muted sm:block">
        Demo
      </span>
      <button
        type="button"
        aria-pressed={role === 'visitor'}
        onClick={() => onChangeRole('visitor')}
        className={[
          'rounded-xl px-3 py-1.5 text-xs font-medium transition',
          role === 'visitor'
            ? 'bg-primary text-on-primary'
            : 'text-foreground-muted hover:bg-muted hover:text-foreground',
        ].join(' ')}
      >
        Visitante
      </button>
      <button
        type="button"
        aria-pressed={role === 'donor'}
        onClick={() => onChangeRole('donor')}
        className={[
          'rounded-xl px-3 py-1.5 text-xs font-medium transition',
          role === 'donor'
            ? 'bg-primary text-on-primary'
            : 'text-foreground-muted hover:bg-muted hover:text-foreground',
        ].join(' ')}
      >
        Donante
      </button>
    </div>
  );
}