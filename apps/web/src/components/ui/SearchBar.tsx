import { useRef, type ChangeEvent, type KeyboardEvent } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  onSubmit?: (value: string) => void;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Buscar materias o apuntes',
  className = '',
  onSubmit,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onChange(e.target.value);
  }

  function handleClear() {
    onChange('');
    inputRef.current?.focus();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape' && value) {
      e.preventDefault();
      handleClear();
    } else if (e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit(value.trim());
    }
  }

  return (
    <div
      role="search"
      className={[
        'group flex h-10 w-full items-center gap-2.5 rounded-full border border-transparent bg-muted px-3.5 text-sm transition-colors',
        'hover:bg-muted-hover focus-within:border-border-focus focus-within:bg-surface-raised',
        className,
      ].join(' ')}
    >
      {/* Ícono de lupa */}
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="size-4 shrink-0 text-foreground-muted transition-colors group-focus-within:text-foreground"
      >
        <path
          d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        className={[
          'w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-foreground-muted',
          'focus:outline-none focus-visible:outline-none',
          // Oculta el botón nativo de limpiar en WebKit/Chrome para usar el nuestro consistente
          '[&::-webkit-search-cancel-button]:appearance-none',
        ].join(' ')}
      />

      {value.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Limpiar búsqueda"
          className="flex size-5 shrink-0 items-center justify-center rounded-full text-xs text-foreground-muted transition hover:bg-border hover:text-foreground"
        >
          ✕
        </button>
      )}
    </div>
  );
}
