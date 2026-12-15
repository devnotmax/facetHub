import { useEffect, useState } from 'react';
import type { Subject } from '@facet/shared';
import { SubjectCardSkeleton } from '@/components/ui/Skeleton';
import { SubjectCard, type SubjectCardData, type SubjectIconName } from '@/components/ui/SubjectCard';
import { useCachedQuery } from '@/hooks/useCachedQuery';
import { getCareers, getSubjects } from '@/services/catalog';

interface SubjectsViewProps {
  initialCareerId?: string;
  initialQuery?: string;
  onOpenSubject: (slug: string) => void;
  onBack: () => void;
}

function pickSubjectIcon(slug: string): SubjectIconName {
  if (slug.includes('programacion') || slug.includes('algoritmo') || slug.includes('informatica')) {
    return 'code';
  }
  if (slug.includes('analisis') || slug.includes('algebra') || slug.includes('matematica')) {
    return 'calculator';
  }
  if (slug.includes('arquitectura') || slug.includes('sistemas')) {
    return 'cpu';
  }
  return 'book';
}

function toSubjectCardData(subject: Subject): SubjectCardData {
  return {
    id: subject.slug,
    title: subject.name,
    yearLabel: `Año ${subject.year}`,
    moduleLabel: `Módulo ${subject.module}`,
    tags: [],
    description: subject.description ?? 'Material de estudio y apuntes compartidos.',
    resourcesCount: subject.resourceCount,
    icon: pickSubjectIcon(subject.slug),
  };
}

export function SubjectsView({
  initialCareerId,
  initialQuery = '',
  onOpenSubject,
  onBack,
}: SubjectsViewProps) {
  const [selectedCareerId, setSelectedCareerId] = useState<string>(initialCareerId ?? '');
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setSelectedCareerId(initialCareerId ?? '');
  }, [initialCareerId]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const { data: careersData } = useCachedQuery('catalog:careers', getCareers);
  const careers = careersData ?? [];

  const trimmedQuery = query.trim();
  const cacheKey = `catalog:subjects:${selectedCareerId}:${trimmedQuery}`;

  const { data: subjectsData, loading, error } = useCachedQuery(
    cacheKey,
    () =>
      getSubjects({
        careerId: selectedCareerId || undefined,
        q: trimmedQuery || undefined,
      }),
  );

  const subjects = subjectsData ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 text-sm text-foreground-muted hover:text-foreground"
      >
        ← Volver al inicio
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-montserrat text-2xl font-semibold text-foreground sm:text-3xl">
            Explorar materias
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Filtrá por carrera o buscá por nombre para encontrar material.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar materia..."
            aria-label="Buscar materia"
            className="h-10 rounded-xl border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-faint"
          />
          <select
            value={selectedCareerId}
            onChange={(e) => setSelectedCareerId(e.target.value)}
            aria-label="Filtrar por carrera"
            className="h-10 rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
          >
            <option value="">Todas las carreras</option>
            {careers.map((career) => (
              <option key={career.id} value={career.id}>
                {career.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <SubjectCardSkeleton key={item} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-7 rounded-2xl border border-border bg-surface p-6 text-sm text-foreground-muted">
          {error}
        </div>
      )}

      {!loading && !error && subjects.length === 0 && (
        <div className="mt-7 rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-foreground-muted">
          No encontramos materias con esos filtros.
        </div>
      )}

      {!loading && !error && subjects.length > 0 && (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={toSubjectCardData(subject)}
              onSelect={onOpenSubject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
