import { useEffect, useState } from 'react';
import { SubjectDetailSkeleton } from '@/components/ui/Skeleton';
import { useCachedQuery } from '@/hooks/useCachedQuery';
import { getSectionResources, getSubjectBySlug, getSubjectSections } from '@/services/catalog';
import { SubjectBreadcrumb } from './components/SubjectBreadcrumb';
import { SubjectHeroBanner } from './components/SubjectHeroBanner';
import { SubjectPrerequisitesBar } from './components/SubjectPrerequisitesBar';
import { SubjectSectionTabs } from './components/SubjectSectionTabs';
import { SubjectResourceList } from './components/SubjectResourceList';

interface SubjectViewProps {
  subjectId: string;
  isDonor?: boolean;
  isAuthenticated?: boolean;
  onRequireLogin?: () => void;
  onBack: () => void;
  onExploreSubjects?: () => void;
  onOpenPractical: (id: string) => void;
}

export function SubjectView({
  subjectId,
  isDonor = false,
  isAuthenticated = false,
  onRequireLogin,
  onBack,
  onExploreSubjects,
  onOpenPractical,
}: SubjectViewProps) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const {
    data: subject,
    loading: loadingSubject,
    error: subjectError,
  } = useCachedQuery(`catalog:subject:${subjectId}`, () => getSubjectBySlug(subjectId));

  const { data: sectionsData, loading: loadingSections } = useCachedQuery(
    `catalog:subject-sections:${subjectId}`,
    () => getSubjectSections(subjectId),
  );

  const sections = sectionsData ?? [];

  useEffect(() => {
    if (sections.length > 0 && !sections.some((s) => s.id === activeSectionId)) {
      setActiveSectionId(sections[0]?.id ?? null);
    }
  }, [sections, activeSectionId]);

  const activeSection = sections.find((s) => s.id === activeSectionId);
  const isActiveSectionLocked = Boolean(activeSection?.isPremium && !isDonor);

  const { data: resourcesData, loading: loadingResources } = useCachedQuery(
    `catalog:section-resources:${activeSectionId ?? 'none'}`,
    () => getSectionResources(activeSectionId!),
    { enabled: Boolean(activeSectionId) && !isActiveSectionLocked },
  );

  const resources = isActiveSectionLocked ? [] : (resourcesData ?? []);

  if (loadingSubject || loadingSections) {
    return <SubjectDetailSkeleton />;
  }

  if (subjectError || !subject) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SubjectBreadcrumb onBack={onBack} onExploreSubjects={onExploreSubjects} />
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-foreground-muted">
          {subjectError ?? 'Materia no encontrada.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SubjectBreadcrumb onBack={onBack} onExploreSubjects={onExploreSubjects} />
      <SubjectHeroBanner
        name={subject.name}
        description={subject.description}
        year={subject.year}
        module={subject.module}
        resourceCount={subject.resourceCount}
        isSaved={isAuthenticated && isSaved}
        onToggleSave={() => {
          if (!isAuthenticated) {
            onRequireLogin?.();
            return;
          }
          setIsSaved((prev) => !prev);
        }}
      />

      <SubjectPrerequisitesBar prerequisites={subject.prerequisites ?? []} />

      <SubjectSectionTabs
        sections={sections}
        activeSectionId={activeSectionId}
        isDonor={isDonor}
        onSelectSection={setActiveSectionId}
      />

      <SubjectResourceList
        sectionName={activeSection?.name}
        sectionSlug={activeSection?.slug}
        resources={resources}
        loading={loadingResources}
        isLocked={isActiveSectionLocked}
        onOpenPractical={onOpenPractical}
      />
    </div>
  );
}
