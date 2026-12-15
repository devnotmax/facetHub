import { BookOpen, Upload } from 'lucide-react';

interface ContributeBannerProps {
  onContributeClick?: () => void;
}

export function ContributeBanner({ onContributeClick }: ContributeBannerProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-2 pb-4 sm:px-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        {/* Ícono circular + textos */}
        <div className="flex items-center gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-primary">
            <BookOpen className="size-4" strokeWidth={1.8} aria-hidden="true" />
          </div>

          <div>
            <h2 className="font-montserrat text-sm font-semibold text-foreground sm:text-base">
              ¿Tenés material que puede ayudar?
            </h2>
            <p className="text-xs text-foreground-muted sm:text-sm">
              Compartí tus apuntes y hacé más liviano el camino de alguien más.
            </p>
          </div>
        </div>

        {/* Botón pill "Quiero colaborar" */}
        <button
          type="button"
          onClick={onContributeClick}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-border bg-surface-raised px-4 py-2 text-xs font-semibold text-foreground transition hover:border-border-focus hover:bg-muted sm:self-auto"
        >
          <Upload className="size-3.5 text-foreground-muted" aria-hidden="true" />
          <span>Quiero colaborar</span>
        </button>
      </div>
    </section>
  );
}
