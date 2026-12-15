import { Calendar, FileText, Heart } from 'lucide-react';

interface SubjectHeroBannerProps {
  name: string;
  description?: string | null;
  year: number | string;
  module: number | string;
  resourceCount: number;
  isSaved: boolean;
  onToggleSave: () => void;
}

export function SubjectHeroBanner({
  name,
  description,
  year,
  module,
  resourceCount,
  isSaved,
  onToggleSave,
}: SubjectHeroBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-linear-to-r from-[#1b3b91] via-[#346deaa7] to-[#1e1b4b] p-6 text-white shadow-sm sm:p-8">
      {/* Círculos decorativos a la derecha como en el diseño */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 size-64 rounded-full border border-white/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-16 size-36 rounded-full border border-white/10"
      />

      <div className="relative">
        {/* Pills superiores */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-white backdrop-blur-xs">
            Módulo {module}
          </span>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-white backdrop-blur-xs">
            {year}° año
          </span>
          <span className="px-1 font-semibold uppercase tracking-wider text-white/80">
            FACET · UNT
          </span>
        </div>

        {/* Título y bajada */}
        <h1 className="mt-4 font-montserrat text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {name}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
            {description}
          </p>
        )}

        {/* Fila inferior: métricas + botón Guardar materia */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5 text-xs text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5" aria-hidden="true" />
              <span>{resourceCount} recursos compartidos</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" aria-hidden="true" />
              <span>Actualizada este cuatrimestre</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            className={[
              'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition backdrop-blur-xs',
              isSaved
                ? 'border-white bg-white text-[#1e1b4b]'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/20',
            ].join(' ')}
          >
            <Heart
              className={['size-3.5', isSaved ? 'fill-current' : ''].join(' ')}
              aria-hidden="true"
            />
            <span>{isSaved ? 'Materia guardada' : 'Guardar materia'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
