/**
 * HealthStatus — Verifica la conexión con la API Fastify.
 * Reescrito sin dependencias de shadcn/ui para usar
 * clases Tailwind directamente con nuestros tokens.
 */
import { useEffect, useState, useCallback } from 'react';
import { type HealthCheckResponse, healthCheckResponseSchema } from '@facet/shared';
import { Activity, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HealthStatusProps {
  apiUrl?: string;
}

export function HealthStatus({ apiUrl = '/health' }: HealthStatusProps) {
  const [state, setState] = useState<'loading' | 'connected' | 'error'>('loading');
  const [data, setData] = useState<HealthCheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setState('loading');
    setError(null);

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`Respuesta HTTP con código ${response.status}`);
      }

      const json = await response.json();
      const parsed = healthCheckResponseSchema.safeParse(json);

      if (!parsed.success) {
        throw new Error('El formato de respuesta de la API no es válido');
      }

      setData(parsed.data);
      setState('connected');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido al conectar');
      setState('error');
    }
  }, [apiUrl]);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="w-full max-w-md mx-auto rounded-xl border border-border bg-surface shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 p-4 sm:p-5 border-b border-border">
        <div className="flex items-center gap-2">
          <Activity className="size-5 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Estado del servidor</h2>
        </div>
        {state === 'loading' && (
          <span className="rounded-full border border-border px-2.5 py-0.5 text-xs text-foreground-muted animate-pulse">
            Comprobando...
          </span>
        )}
        {state === 'connected' && (
          <span className="flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle2 className="size-3.5" /> Conectado
          </span>
        )}
        {state === 'error' && (
          <span className="flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
            <AlertCircle className="size-3.5" /> Error
          </span>
        )}
      </div>

      {/* Contenido */}
      <div className="p-4 sm:p-5 space-y-4">
        <p className="text-xs text-foreground-muted">
          Verificación de conectividad entre el frontend y la API Fastify.
        </p>

        {state === 'loading' && (
          <div className="flex items-center justify-center py-6 text-foreground-muted text-sm gap-2">
            <RefreshCw className="size-4 animate-spin text-primary" />
            <span>Consultando salud de la API...</span>
          </div>
        )}

        {state === 'connected' && data && (
          <div className="space-y-3">
            <div className="rounded-lg bg-muted border border-border p-3 text-xs sm:text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-foreground-muted">Estado del backend:</span>
                <span className="font-medium text-green-600 dark:text-green-400 uppercase">{data.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-muted">Tiempo activo:</span>
                <span className="font-mono font-medium">{data.uptime} s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground-muted">Último reporte:</span>
                <span className="font-mono text-[11px] sm:text-xs">
                  {new Date(data.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={checkHealth}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-lg border border-border',
                'px-4 py-2 text-xs sm:text-sm font-medium text-foreground',
                'transition hover:bg-muted',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              )}
            >
              <RefreshCw className="size-3.5" />
              Verificar de nuevo
            </button>
          </div>
        )}

        {state === 'error' && (
          <div className="space-y-3">
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-xs sm:text-sm text-red-700 dark:text-red-400 space-y-1">
              <p className="font-medium">No se pudo contactar con la API</p>
              <p className="opacity-90">{error}</p>
            </div>

            <button
              type="button"
              onClick={checkHealth}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-lg',
                'bg-primary px-4 py-2 text-xs sm:text-sm font-medium text-on-primary',
                'transition hover:bg-primary-hover',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              )}
            >
              <RefreshCw className="size-3.5" />
              Reintentar conexión
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
