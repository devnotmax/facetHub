import { ArrowRight } from 'lucide-react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionVariant?: 'link' | 'pill';
  onAction?: () => void;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionVariant = 'link',
  onAction,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-primary">
          {eyebrow}
        </span>
        <h2 className="mt-1 font-montserrat text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-foreground-muted">{subtitle}</p>}
      </div>

      {actionLabel &&
        onAction &&
        (actionVariant === 'pill' ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-foreground transition hover:border-border-focus hover:bg-muted sm:self-auto"
          >
            {actionLabel}
          </button>
        ) : (
          <button
            type="button"
            onClick={onAction}
            className="group inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-medium text-primary transition hover:text-primary-hover sm:self-auto"
          >
            <span>{actionLabel}</span>
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        ))}
    </div>
  );
}
