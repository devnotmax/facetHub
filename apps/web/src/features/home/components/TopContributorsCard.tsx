import { ArrowRight, Award, Sparkles, Upload } from 'lucide-react';

interface Contributor {
  id: string;
  rank: string;
  initials: string;
  name: string;
  career: string;
  points: number;
}

interface TopContributorsCardProps {
  onContributeClick?: () => void;
}

const TOP_CONTRIBUTORS: Contributor[] = [
  {
    id: 'sofia-m',
    rank: '01',
    initials: 'SM',
    name: 'Sofía M.',
    career: 'Lic. en Computación',
    points: 1280,
  },
  {
    id: 'martin-r',
    rank: '02',
    initials: 'MR',
    name: 'Martín R.',
    career: 'Ing. en Computación',
    points: 1045,
  },
  {
    id: 'lucia-f',
    rank: '03',
    initials: 'LF',
    name: 'Lucía F.',
    career: 'Lic. en Computación',
    points: 890,
  },
  {
    id: 'nicolas-a',
    rank: '04',
    initials: 'NA',
    name: 'Nicolás A.',
    career: 'Ing. en Computación',
    points: 720,
  },
  {
    id: 'valentina-g',
    rank: '05',
    initials: 'VG',
    name: 'Valentina G.',
    career: 'Ing. Eléctrica',
    points: 615,
  },
];

export function TopContributorsCard({ onContributeClick }: TopContributorsCardProps) {
  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-border bg-surface">
      {/* Cabecera */}
      <div className="bg-linear-to-b from-primary-subtle/50 to-transparent p-6 pb-4 sm:p-7 sm:pb-4">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Award className="size-3.5" aria-hidden="true" />
          <span>Comunidad</span>
        </div>

        <h2 className="mt-1.5 font-montserrat text-xl font-bold tracking-tight text-foreground">
          Quienes más comparten
        </h2>
        <p className="mt-0.5 text-xs text-foreground-muted">Un gracias en forma de puntos.</p>

        <div className="mt-4">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
        </div>
      </div>

      {/* Ranking top 5 */}
      <ul className="divide-y divide-border px-6 sm:px-7">
        {TOP_CONTRIBUTORS.map((person, index) => {
          const isLeader = index === 0;
          return (
            <li key={person.id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-5 shrink-0 text-[11px] font-semibold tabular-nums text-foreground-faint">
                  {person.rank}
                </span>

                <span
                  className={[
                    'flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                    isLeader
                      ? 'border-primary/30 bg-primary-subtle text-primary'
                      : 'border-border bg-muted text-foreground-muted',
                  ].join(' ')}
                >
                  {person.initials}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{person.name}</p>
                  <p className="truncate text-[11px] text-foreground-muted">{person.career}</p>
                </div>
              </div>

              <span
                className={[
                  'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums',
                  isLeader ? 'bg-primary-subtle text-primary' : 'bg-muted text-foreground-muted',
                ].join(' ')}
              >
                {person.points.toLocaleString('es-AR')} pts
              </span>
            </li>
          );
        })}
      </ul>

      {/* Pie inferior "Sumate y compartí →" */}
      <div className="px-6 pt-3 pb-6 sm:px-7 sm:pb-7">
        <button
          type="button"
          onClick={onContributeClick}
          className="group flex w-full items-center justify-between border-t border-border pt-4 text-xs font-semibold text-primary transition hover:text-primary-hover"
        >
          <span className="inline-flex items-center gap-2">
            <Upload className="size-3.5" aria-hidden="true" />
            <span>Sumate y compartí</span>
          </span>
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
