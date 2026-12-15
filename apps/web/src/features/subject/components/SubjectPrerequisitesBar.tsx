import { Layers } from 'lucide-react';

export interface PrerequisiteItem {
  id: string;
  name: string;
}

interface SubjectPrerequisitesBarProps {
  prerequisites: PrerequisiteItem[];
}

export function SubjectPrerequisitesBar({ prerequisites }: SubjectPrerequisitesBarProps) {
  if (prerequisites.length === 0) return null;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
      <span className="inline-flex items-center gap-1.5 font-medium text-foreground-muted">
        <Layers className="size-3.5 text-primary" aria-hidden="true" />
        <span>Correlativas sugeridas</span>
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {prerequisites.map((pre) => (
          <span
            key={pre.id}
            className="rounded-full border border-border bg-surface px-3 py-1 font-medium text-foreground"
          >
            {pre.name}
          </span>
        ))}
      </div>
    </div>
  );
}
