import { useState } from 'react';
import { ArrowRight, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import type { AuthUser } from '@facet/shared';
import type { View } from '@/types/navigation';
import { SearchBar } from '@/components/ui/SearchBar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface NavbarProps {
  activeView: View;
  user: AuthUser | null;
  onGoHome: () => void;
  onExploreSubjects?: () => void;
  onOpenAdmin?: () => void;
  onSearch?: (query: string) => void;
  onLoginClick?: () => void;
  onSignupClick?: () => void;
  onLogoutClick?: () => void;
}

export function Navbar({
  activeView,
  user,
  onGoHome,
  onExploreSubjects,
  onOpenAdmin,
  onSearch,
  onLoginClick,
  onSignupClick,
  onLogoutClick,
}: NavbarProps) {
  const [query, setQuery] = useState('');

  const isHomeActive = activeView.name === 'home';
  const isSubjectsActive = activeView.name === 'subjects' || activeView.name === 'subject';

  function handleQueryChange(nextValue: string) {
    setQuery(nextValue);
    onSearch?.(nextValue);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Marca */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex shrink-0 items-center gap-2 rounded-lg font-semibold tracking-tight text-foreground"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-on-primary text-sm font-bold">
            F
          </span>
          FacetHub
        </button>

        {/* Navegación */}
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-2 text-xs font-medium">
            <li>
              <button
                type="button"
                onClick={onGoHome}
                aria-current={isHomeActive ? 'page' : undefined}
                className={[
                  'rounded-full px-4 py-2 text-foreground transition hover:bg-primary-subtle-hover',
                  isHomeActive ? 'bg-muted' : '',
                ]
                  .join(' ')
                  .trim()}
              >
                Inicio
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onExploreSubjects}
                aria-current={isSubjectsActive ? 'page' : undefined}
                className={[
                  'rounded-full px-4 py-2 text-foreground transition hover:bg-primary-subtle-hover',
                  isSubjectsActive ? 'bg-muted' : '',
                ]
                  .join(' ')
                  .trim()}
              >
                Explorar materias
              </button>
            </li>
          </ul>
        </nav>

        {/* Barra de búsqueda */}
        <SearchBar
          value={query}
          onChange={handleQueryChange}
          placeholder="Buscar materias o apuntes"
          className="max-w-xs sm:max-w-sm"
        />

        {/* Acciones derechas */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {user ? (
            <>
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition',
                    activeView.name === 'admin'
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border bg-surface text-foreground hover:bg-muted',
                  ].join(' ')}
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Admin</span>
                </button>
              )}
              <button
                type="button"
                onClick={onLogoutClick}
                aria-label="Cerrar sesión"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground-muted transition hover:bg-muted hover:text-foreground"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onLoginClick}
                className="flex justify-center items-center rounded-tl-xl rounded-br-xl bg-primary px-4 py-2 text-xs font-medium text-on-primary transition hover:bg-primary-hover"
              >
                Ingresar
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onSignupClick}
                className="flex justify-center items-center rounded-tl-xl rounded-br-xl bg-foreground px-4 py-2 text-xs font-medium text-on-primary transition hover:bg-foreground-muted"
              >
                Registrarse
                <UserPlus className="ml-2 size-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
