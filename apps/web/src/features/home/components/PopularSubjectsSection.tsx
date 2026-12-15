import type { Subject } from '@facet/shared';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SubjectCardSkeleton } from '@/components/ui/Skeleton';
import { SubjectCard, type SubjectCardData, type SubjectIconName } from '@/components/ui/SubjectCard';
import { useCachedQuery } from '@/hooks/useCachedQuery';
import { getSubjects } from '@/services/catalog';

interface PopularSubjectsSectionProps {
  onOpenSubject: (subjectSlug: string) => void;
  onExploreAll?: () => void;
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

export function PopularSubjectsSection({
  onOpenSubject,
  onExploreAll,
}: PopularSubjectsSectionProps) {
  const { data, loading, error } = useCachedQuery('catalog:subjects:all', () => getSubjects());

  const subjects = (data ?? []).slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionHeader
        eyebrow="Lo más consultado"
        title="Materias populares"
        subtitle="Material útil, ordenado y compartido por la comunidad."
        actionLabel="Explorar materias"
        actionVariant="pill"
        onAction={onExploreAll}
      />

      {loading && (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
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
        <div className="mt-7 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-foreground-muted">
          Todavía no hay materias cargadas.
        </div>
      )}

      {!loading && !error && subjects.length > 0 && (
        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={toSubjectCardData(subject)}
              onSelect={onOpenSubject}
            />
          ))}
        </div>
      )}
    </section>
  );
}
