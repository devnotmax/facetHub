import { ArrowLeft } from 'lucide-react';

interface SubjectBreadcrumbProps {
  onBack: () => void;
  onExploreSubjects?: () => void;
}

export function SubjectBreadcrumb({ onBack, onExploreSubjects }: SubjectBreadcrumbProps) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4 text-xs font-medium text-foreground-muted">
      <button
        type="button"
        onClick={onBack}
        className="group inline-flex items-center gap-1.5 transition hover:text-foreground"
      >
        <ArrowLeft
          className="size-3.5 transition-transform group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        <span>Volver al inicio</span>
      </button>

      {onExploreSubjects && (
        <button
          type="button"
          onClick={onExploreSubjects}
          className="inline-flex items-center gap-1.5 transition hover:text-foreground"
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground-muted" />
          <span>Explorar materias</span>
        </button>
      )}
    </div>
  );
}
