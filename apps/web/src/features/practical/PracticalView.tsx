import { practicals } from '@/lib/mock-data';
import type { DemoRole } from '@/lib/mock-data';

interface PracticalViewProps {
  practicalId: string;
  role: DemoRole;
  onBack: () => void;
}

export function PracticalView({ practicalId, role, onBack }: PracticalViewProps) {
  const practical = practicals.find((p) => p.id === practicalId);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 text-sm text-foreground-muted hover:text-foreground"
      >
        ← Volver a la materia
      </button>
      <h1 className="text-2xl font-semibold text-foreground">{practical?.title ?? practicalId}</h1>
      <p className="mt-2 text-foreground-muted">{practical?.enunciation}</p>

      {/* Ejemplo de cómo ya queda listo para usar el rol */}
      <div className="mt-6 rounded-xl border border-border p-4 text-sm">
        {role === 'donor' ? (
          <p className="text-primary font-medium">✓ Acceso completo a soluciones desbloqueado</p>
        ) : (
          <p className="text-foreground-muted">
            🔒 Modo visitante: iniciá sesión o colaborá para ver soluciones
          </p>
        )}
      </div>
    </div>
  );
}
