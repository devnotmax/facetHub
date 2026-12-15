import { HeroSection } from './components/HeroSection';
import { CareersSection } from './components/CareersSection';
import { PopularSubjectsSection } from './components/PopularSubjectsSection';
import { FreshmanGuideCard } from './components/FreshmanGuideCard';
import { TopContributorsCard } from './components/TopContributorsCard';
import { ContributeBanner } from './components/ContributeBanner';

interface HomeViewProps {
  onOpenSubject: (id: string) => void;
  onExploreSubjects: (careerId?: string) => void;
  onSearch?: (query: string) => void;
  onContribute?: () => void;
}

export function HomeView({
  onOpenSubject,
  onExploreSubjects,
  onSearch,
  onContribute,
}: HomeViewProps) {
  return (
    <div className="pb-12">
      <HeroSection onSearch={onSearch} />

      <CareersSection
        onSelectCareer={(careerId) => onExploreSubjects(careerId)}
        onExploreAll={() => onExploreSubjects()}
      />

      <PopularSubjectsSection
        onOpenSubject={onOpenSubject}
        onExploreAll={() => onExploreSubjects()}
      />

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <FreshmanGuideCard />
          </div>
          <div className="lg:col-span-5">
            <TopContributorsCard onContributeClick={onContribute} />
          </div>
        </div>
      </section>

      <ContributeBanner onContributeClick={onContribute} />
    </div>
  );
}
