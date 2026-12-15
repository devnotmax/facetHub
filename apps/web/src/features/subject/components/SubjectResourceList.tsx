import { Lock } from 'lucide-react';
import { ResourceListSkeleton } from '@/components/ui/Skeleton';
import { SubjectResourceCard, type SubjectResourceItem } from './SubjectResourceCard';

interface SubjectResourceListProps {
  sectionName?: string;
  sectionSlug?: string;
  resources: SubjectResourceItem[];
  loading: boolean;
  isLocked?: boolean;
  onOpenPractical: (id: string) => void;
  onViewResource?: (resource: SubjectResourceItem) => void;
  onDownloadResource?: (resource: SubjectResourceItem) => void;
}

export function SubjectResourceList({
  sectionName,
  sectionSlug,
  resources,
  loading,
  isLocked = false,
  onOpenPractical,
  onViewResource,
  onDownloadResource,
}: SubjectResourceListProps) {
  const headingTitle = sectionName ? `${sectionName} de la materia` : 'Recursos de la materia';

  return (
    <div className="mt-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-montserrat text-base font-semibold text-foreground sm:text-lg">
            {headingTitle}
          </h2>
          <p className="text-xs text-foreground-muted">
            Contenidos, objetivos y organización del cursado.
          </p>
        </div>

        {!loading && !isLocked && (
          <span className="shrink-0 text-xs font-medium text-foreground-muted">
            {resources.length} {resources.length === 1 ? 'material' : 'materiales'}
          </span>
        )}
      </div>

      {isLocked ? (
        <div className="rounded-2xl border border-amber-500/25 bg-surface p-8 text-center">
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/10 text-amber-400">
            <Lock className="size-5" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-foreground sm:text-base">
            Contenido exclusivo para donantes
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-foreground-muted sm:text-sm">
            Necesitás ser usuario donante para acceder al contenido de{' '}
            {sectionName ?? 'esta sección'}.
          </p>
        </div>
      ) : loading ? (
        <ResourceListSkeleton />
      ) : resources.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-foreground-muted">
          <p>Todavía no hay recursos cargados en {sectionName ?? 'esta sección'}.</p>
          {sectionSlug === 'trabajos-practicos' && (
            <button
              type="button"
              onClick={() => onOpenPractical('tp-1')}
              className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-medium text-on-primary hover:bg-primary-hover"
            >
              Ver práctico de ejemplo
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {resources.map((resource) => (
            <SubjectResourceCard
              key={resource.id}
              resource={resource}
              onView={onViewResource}
              onDownload={onDownloadResource}
            />
          ))}
        </div>
      )}
    </div>
  );
}
