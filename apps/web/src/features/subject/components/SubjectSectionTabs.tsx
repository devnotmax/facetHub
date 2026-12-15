import {
  BookOpen,
  ClipboardList,
  Crown,
  FileText,
  FolderKanban,
  Play,
  type LucideIcon,
} from 'lucide-react';
import { Tooltip } from '@/components/ui/Tooltip';

export interface SubjectSectionItem {
  id: string;
  name: string;
  slug?: string;
  isPremium?: boolean;
  count?: number;
}

interface SubjectSectionTabsProps {
  sections: SubjectSectionItem[];
  activeSectionId: string | null;
  isDonor?: boolean;
  onSelectSection: (sectionId: string) => void;
}

function getSectionIcon(section: SubjectSectionItem): LucideIcon {
  const key = `${section.slug ?? ''} ${section.name}`.toLowerCase();
  if (key.includes('programa')) return FolderKanban;
  if (key.includes('bibliograf')) return BookOpen;
  if (key.includes('apunt')) return FileText;
  if (key.includes('teor') || key.includes('video')) return Play;
  return ClipboardList;
}

export function SubjectSectionTabs({
  sections,
  activeSectionId,
  isDonor = false,
  onSelectSection,
}: SubjectSectionTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Secciones de la materia"
      className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-border"
    >
      {sections.map((section) => {
        const isActive = section.id === activeSectionId;
        const isLocked = Boolean(section.isPremium && !isDonor);
        const Icon = getSectionIcon(section);

        const tabButton = (
          <button
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectSection(section.id)}
            className={[
              'relative inline-flex shrink-0 items-center gap-2 pb-3.5 text-sm font-medium transition',
              isActive ? 'text-foreground' : 'text-foreground-muted hover:text-foreground',
            ].join(' ')}
          >
            <Icon
              className={['size-4', isActive ? 'text-primary' : 'text-foreground-muted'].join(' ')}
              aria-hidden="true"
            />
            <span>{section.name}</span>

            {typeof section.count === 'number' && !isLocked && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground-muted">
                {section.count}
              </span>
            )}

            {section.isPremium && (
              <Crown
                className={['size-3.5', isLocked ? 'text-amber-300' : 'text-amber-400'].join(' ')}
                aria-hidden="true"
              />
            )}

            {isActive && (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-primary"
              />
            )}
          </button>
        );

        return (
          <Tooltip
            key={section.id}
            content="Necesitás ser usuario donante para acceder a este contenido."
            disabled={!isLocked}
            side="top"
          >
            {tabButton}
          </Tooltip>
        );
      })}
    </div>
  );
}
