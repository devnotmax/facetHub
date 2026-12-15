import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Search,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

interface HeroSectionProps {
  onSearch?: (query: string) => void;
}

const MEMBER_INITIALS = ['SM', 'MR', 'LF'];

export function HeroSection({ onSearch }: HeroSectionProps) {
  const [query, setQuery] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch?.(query.trim());
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-10 sm:px-10 sm:py-14 lg:px-12">
        {/* Glow ambiental azul sutil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-10 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Columna izquierda */}
          <div className="text-left lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              <span>FACET · UNT · COMUNIDAD ESTUDIANTIL</span>
            </div>

            <h1 className="mt-5 font-montserrat text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Estudiar en equipo <span className="block text-primary">cambia todo.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground-muted sm:text-lg">
              Apuntes, clases y recursos compartidos por estudiantes de la Facultad de Ciencias
              Exactas y Tecnología.
            </p>

            {/* Buscador principal */}
            <form
              onSubmit={handleSubmit}
              className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-border bg-background/80 p-1.5 shadow-sm transition focus-within:border-border-focus focus-within:ring-2 focus-within:ring-ring/20"
            >
              <div className="flex flex-1 items-center gap-2.5 pl-3">
                <Search className="size-4 shrink-0 text-foreground-muted" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="¿Qué necesitás estudiar?"
                  aria-label="¿Qué necesitás estudiar?"
                  className="w-full min-w-0 bg-transparent py-2 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover active:bg-primary-active"
              >
                <span>Buscar</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>

            {/* Checks inferiores */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-foreground-muted">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-primary" aria-hidden="true" />
                <span>Material organizado por materia</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-primary" aria-hidden="true" />
                <span>Hecho para estudiantes</span>
              </span>
            </div>
          </div>

          {/* Columna derecha: tarjeta flotante */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-border bg-background/70 p-6 shadow-sm sm:p-7">
              <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary-subtle px-3 py-1 text-xs font-semibold text-primary">
                Tu espacio de estudio
              </span>

              <h2 className="mt-4 font-montserrat text-xl font-semibold tracking-tight text-foreground">
                Una biblioteca hecha entre todos
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
                Encontrá lo que necesitás y compartí lo que ya aprendiste.
              </p>

              <div className="mt-5 flex size-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <BookOpen className="size-5" aria-hidden="true" />
              </div>

              <div className="mt-6 space-y-3">
                {/* Stat 1 */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-raised p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                      <Users className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">42 recursos nuevos</p>
                      <p className="text-xs text-foreground-muted">se sumaron esta semana</p>
                    </div>
                  </div>

                  <span className="rounded-full bg-primary-subtle px-2.5 py-1 text-xs font-semibold text-primary">
                    +18%
                  </span>
                </div>

                {/* Stat 2 */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-raised p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-primary">
                      <GraduationCap className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">3 carreras</p>
                      <p className="text-xs text-foreground-muted">una misma comunidad</p>
                    </div>
                  </div>

                  <div className="flex gap-2 -space-x-1.5">
                    {MEMBER_INITIALS.map((initials, idx) => (
                      <span
                        key={initials}
                        className={[
                          'flex size-7 items-center justify-center rounded-full border border-border text-[10px] font-semibold',
                          idx === 0
                            ? 'bg-primary-subtle text-primary'
                            : 'bg-muted text-foreground-muted',
                        ].join(' ')}
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-foreground-muted">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Zap className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Comunidad activa</span>
                </span>
                <span className="text-foreground-faint">Desde 2021</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
