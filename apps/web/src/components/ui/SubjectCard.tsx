import {
  ArrowRight,
  BookOpen,
  Calculator,
  Code2,
  Cpu,
  FileText,
  type LucideIcon,
} from 'lucide-react';

export type SubjectIconName = 'code' | 'calculator' | 'cpu' | 'book';

export interface SubjectCardData {
  id: string;
  title: string;
  yearLabel: string;
  moduleLabel: string;
  tags: string[];
  description: string;
  resourcesCount: number;
  icon: SubjectIconName;
}

interface SubjectCardProps {
  subject: SubjectCardData;
  onSelect: (subjectId: string) => void;
}

const SUBJECT_ICONS: Record<SubjectIconName, LucideIcon> = {
  code: Code2,
  calculator: Calculator,
  cpu: Cpu,
  book: BookOpen,
};

export function SubjectCard({ subject, onSelect }: SubjectCardProps) {
  const Icon = SUBJECT_ICONS[subject.icon] ?? BookOpen;

  return (
    <button
      type="button"
      onClick={() => onSelect(subject.id)}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface text-left transition hover:border-border-focus hover:bg-surface-raised"
    >
      <div>
        {/* Cabecera con banner degradado azul y círculos decorativos */}
        <div className="p-2.5 pb-0">
          <div className="relative flex h-32 flex-col justify-between overflow-hidden rounded-xl bg-linear-to-br from-[#2563eb] via-[#3730a3] to-[#0f172a] p-4 text-white">
            {/* Círculos decorativos del diseño */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full border border-white/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-8 size-20 rounded-full border border-white/10"
            />

            {/* Badge del año arriba a la derecha */}
            <div className="relative flex justify-end">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                {subject.yearLabel}
              </span>
            </div>

            {/* Ícono abajo a la izquierda */}
            <div className="relative">
              <Icon className="size-7 text-white/95" strokeWidth={1.75} aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Contenido textual */}
        <div className="p-5 pt-4">
          <p className="text-xs font-medium text-foreground-muted">
            <span>{subject.moduleLabel}</span>
            {subject.tags.map((tag) => (
              <span key={tag}> · {tag}</span>
            ))}
          </p>

          <h3 className="mt-1.5 font-montserrat text-lg font-semibold text-foreground">
            {subject.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-foreground-muted">
            {subject.description}
          </p>
        </div>
      </div>

      {/* Pie de tarjeta */}
      <div className="flex items-center justify-between border-t border-border px-5 py-3.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground-muted">
          <FileText className="size-3.5" aria-hidden="true" />
          <span>{subject.resourcesCount} recursos</span>
        </span>

        <span className="inline-flex items-center gap-1 font-semibold text-primary">
          <span>Ver materia</span>
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </button>
  );
}
