import { ArrowRight, BookOpen, FileText, GraduationCap, Sparkles } from 'lucide-react';

interface FreshmanGuideCardProps {
  onOpenGuide?: () => void;
  onSelectTip?: (tipId: 'schedule' | 'groups' | 'pace') => void;
}

const GUIDE_TIPS = [
  {
    id: 'schedule' as const,
    title: 'Organizá el cursado',
    subtitle: 'Programas y calendarios',
    icon: BookOpen,
  },
  {
    id: 'groups' as const,
    title: 'Encontrá tu grupo',
    subtitle: 'Apuntes por materia',
    icon: FileText,
  },
  {
    id: 'pace' as const,
    title: 'Estudiá a tu ritmo',
    subtitle: 'Teoría y prácticos',
    icon: Sparkles,
  },
];

export function FreshmanGuideCard({ onOpenGuide, onSelectTip }: FreshmanGuideCardProps) {
  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface">
      {/* Encabezado superior con degradado sutil */}
      <div className="bg-linear1-to-b from-primary-subtle/70 to-transparent p-6 pb-2 sm:p-8 sm:pb-2">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-surface-raised text-primary shadow-2xs">
            <GraduationCap className="size-5" aria-hidden="true" />
          </div>

          <div>
            <span className="block text-xs font-semibold text-primary">Guía para ingresantes</span>
            <h2 className="mt-1 font-montserrat text-2xl font-bold tracking-tight text-foreground sm:text-[1.7rem]">
              Tu primer año, con una mano amiga.
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
              Una guía clara para organizarte, encontrar apuntes y conocer cómo se mueve la FACET.
            </p>
          </div>
        </div>

        {/* Botón pill ancho "Ver la guía →" */}
        <button
          type="button"
          onClick={onOpenGuide}
          className="group mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition hover:border-border-focus hover:bg-surface-raised"
        >
          <span>Ver la guía</span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* 3 mini-tarjetas inferiores */}
      <div className="grid grid-cols-1 gap-3 p-6 pt-5 sm:grid-cols-3 sm:px-8 sm:pb-8">
        {GUIDE_TIPS.map((tip) => {
          const Icon = tip.icon;
          return (
            <button
              key={tip.id}
              type="button"
              onClick={() => onSelectTip?.(tip.id)}
              className="group flex flex-col items-start rounded-2xl border border-border bg-surface-raised/70 p-4 text-left transition hover:border-border-focus hover:bg-surface-raised"
            >
              <Icon className="size-4 text-primary" strokeWidth={1.8} aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold text-foreground">{tip.title}</p>
              <p className="mt-0.5 text-[11px] text-foreground-muted">{tip.subtitle}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
