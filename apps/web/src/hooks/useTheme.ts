import { useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';

/**
 * Gestiona el tema claro/oscuro.
 * - Lee la preferencia del sistema operativo como valor inicial.
 * - Persiste la elección del usuario en localStorage.
 * - Aplica/quita la clase `.dark` en <html>.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('facethub-theme') as Theme | null;
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('facethub-theme', theme);
  }, [theme]);

  function toggle() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  return { theme, setTheme, toggle } as const;
}
