interface FooterProps {
  onGoHome?: () => void;
}

export function Footer({ onGoHome }: FooterProps) {
  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-4 py-6 text-center sm:px-6 md:grid-cols-3 md:text-left">
        {/* Columna 1: Marca e institución */}
        <div className="flex justify-center md:justify-start">
          <button
            type="button"
            onClick={onGoHome}
            className="flex shrink-0 items-center gap-2 rounded-lg font-semibold tracking-tight text-foreground"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-on-primary text-sm font-bold">
              F
            </span>
            <span>FacetHub</span>
            <span className="text-foreground-faint">·</span>
            <span className="text-sm font-medium text-foreground-muted">FACET - UNT</span>
          </button>
        </div>

        {/* Columna 2: Crédito de autoría */}
        <div className="text-center text-xs text-foreground-muted">
          Desarrollado por{' '}
          <a
            href="https://github.com/devnotmax"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-foreground underline decoration-border-strong underline-offset-4 transition hover:text-primary hover:decoration-primary"
          >
            Maximiliano Frías
          </a>
        </div>

        {/* Columna 3: Lema */}
        <div className="md:text-right">
          <p className="text-sm font-medium text-foreground-muted">
            Compartir también es una forma de aprender.
          </p>
        </div>
      </div>
    </footer>
  );
}
