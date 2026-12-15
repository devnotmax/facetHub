import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combina clases de Tailwind de forma segura.
 * Resuelve conflictos (ej: `px-2 px-4` → `px-4`) y concatena
 * condicionales con clsx.
 *
 * Uso:
 *   cn('px-4 py-2', isActive && 'bg-primary text-on-primary')
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
