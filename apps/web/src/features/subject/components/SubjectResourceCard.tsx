import { Download, Eye, FileText } from 'lucide-react';

export interface SubjectResourceItem {
  id: string;
  title: string;
  description?: string | null;
  type: 'video' | 'bibliography' | 'document' | string;
  author?: string;
  categoryLabel?: string;
  sharedLabel?: string;
  isNew?: boolean;
  views: number;
  url?: string;
}

interface SubjectResourceCardProps {
  resource: SubjectResourceItem;
  onView?: (resource: SubjectResourceItem) => void;
  onDownload?: (resource: SubjectResourceItem) => void;
}

export function SubjectResourceCard({ resource, onView, onDownload }: SubjectResourceCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition hover:border-border-focus hover:bg-surface-raised">
      {/* Parte superior: ícono + título + badge Nuevo */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary-subtle text-primary">
              <FileText className="size-4" aria-hidden="true" />
            </span>

            <div>
              <h3 className="text-sm font-semibold text-foreground sm:text-[15px]">
                {resource.title}
              </h3>
              {(resource.author || resource.description) && (
                <p className="mt-0.5 line-clamp-1 text-xs text-foreground-muted">
                  {resource.author ?? resource.description}
                </p>
              )}
            </div>
          </div>

          {resource.isNew && (
            <span className="shrink-0 rounded-full border border-primary/25 bg-primary-subtle px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              Nuevo
            </span>
          )}
        </div>

        {/* Fila intermedia: tipo + vistas */}
        <div className="mt-5 flex items-center justify-between gap-2 text-xs text-foreground-muted">
          <span>{resource.categoryLabel ?? 'Documento de cátedra'}</span>
          <span className="tabular-nums">{resource.views.toLocaleString('es-AR')} vistas</span>
        </div>
      </div>

      {/* Pie inferior: origen + acciones Ver / Descargar */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3.5 text-xs">
        <span className="text-foreground-faint">
          {resource.sharedLabel ?? 'Material compartido'}
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onView?.(resource)}
            className="inline-flex items-center gap-1 font-medium text-foreground-muted transition hover:text-foreground"
          >
            <Eye className="size-3.5" aria-hidden="true" />
            <span>Ver</span>
          </button>

          {onDownload && (
            <button
              type="button"
              onClick={() => onDownload(resource)}
              aria-label={`Descargar ${resource.title}`}
              className="inline-flex items-center justify-center rounded-lg p-1 text-foreground-muted transition hover:bg-muted hover:text-foreground"
            >
              <Download className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
