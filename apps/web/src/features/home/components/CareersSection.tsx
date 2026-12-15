import {
  ArrowRight,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CareerCardSkeleton } from '@/components/ui/Skeleton';
import { useCachedQuery } from '@/hooks/useCachedQuery';
import { getCareers } from '@/services/catalog';

interface CareersSectionProps {
  onSelectCareer?: (careerId: string) => void;
  onExploreAll?: () => void;
}

function getCareerIcon(slug: string): LucideIcon {
  if (slug.includes('programacion') || slug.includes('computacion')) {
    return slug.includes('ingenieria') ? Cpu : Code2;
  }
  if (slug.includes('electric')) return Zap;
  if (slug.includes('civil')) return Compass;
  if (slug.includes('mecanica')) return Wrench;
  if (slug.includes('industrial')) return Layers;
  return GraduationCap;
}

export function CareersSection({ onSelectCareer, onExploreAll }: CareersSectionProps) {
  const { data: careers, loading, error } = useCachedQuery('catalog:careers', getCareers);

  const list = careers ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionHeader
        eyebrow="Empezá por acá"
        title="Elegí tu carrera"
        subtitle="Explorá materias y recursos de tu plan de estudios."
        actionLabel="Ver todas las materias"
        onAction={onExploreAll}
      />

      {loading && (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <CareerCardSkeleton key={item} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-7 rounded-2xl border border-border bg-surface p-6 text-sm text-foreground-muted">
          {error}
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <div className="mt-7 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-foreground-muted">
          Todavía no hay carreras cargadas en la base de datos.
        </div>
      )}

      {!loading && !error && list.length > 0 && (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {list.map((career) => {
            const Icon = getCareerIcon(career.slug);
            return (
              <button
                key={career.id}
                type="button"
                onClick={() => onSelectCareer?.(career.id)}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 text-left transition hover:border-border-focus hover:bg-surface-raised"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary-subtle text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground-muted">
                      {career.subjectCount ?? 0} materias
                    </span>
                  </div>

                  <h3 className="mt-5 font-montserrat text-lg font-semibold text-foreground">
                    {career.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
                    {career.description || `Plan de ${career.durationYears} años.`}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm font-medium text-primary">
                  <span>Explorar carrera</span>
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
