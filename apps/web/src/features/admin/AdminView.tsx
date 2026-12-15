import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { AuthUser, Career } from '@facet/shared';
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminListSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  createCareer,
  createSubject,
  deleteCareer,
  deleteSubject,
  getAdminSubjects,
  updateCareer,
  updateSubject,
  type AdminSubject,
} from '@/services/admin';
import { getCareers } from '@/services/catalog';

interface AdminViewProps {
  user: AuthUser;
  onBack: () => void;
}

type AdminTab = 'subjects' | 'careers';

interface CareerFormState {
  name: string;
  slug: string;
  description: string;
  durationYears: number;
}

interface SubjectFormState {
  name: string;
  slug: string;
  description: string;
  coverImageUrl: string;
  year: number;
  module: number;
  careerIds: string[];
}

const EMPTY_CAREER_FORM: CareerFormState = {
  name: '',
  slug: '',
  description: '',
  durationYears: 5,
};

const EMPTY_SUBJECT_FORM: SubjectFormState = {
  name: '',
  slug: '',
  description: '',
  coverImageUrl: '',
  year: 1,
  module: 1,
  careerIds: [],
};

export function AdminView({ user, onBack }: AdminViewProps) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<AdminTab>('subjects');
  const [careers, setCareers] = useState<Career[]>([]);
  const [subjects, setSubjects] = useState<AdminSubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Career form
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [careerForm, setCareerForm] = useState<CareerFormState>(EMPTY_CAREER_FORM);
  const [savingCareer, setSavingCareer] = useState(false);

  // Subject form
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [subjectForm, setSubjectForm] = useState<SubjectFormState>(EMPTY_SUBJECT_FORM);
  const [savingSubject, setSavingSubject] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [careersData, subjectsData] = await Promise.all([getCareers(), getAdminSubjects()]);
      setCareers(careersData);
      setSubjects(subjectsData);
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al cargar datos del panel.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // ── Career handlers ──────────────────────────────────────

  function startEditCareer(career: Career) {
    setEditingCareerId(career.id);
    setCareerForm({
      name: career.name,
      slug: career.slug,
      description: career.description ?? '',
      durationYears: career.durationYears,
    });
    setFeedback(null);
  }

  function resetCareerForm() {
    setEditingCareerId(null);
    setCareerForm(EMPTY_CAREER_FORM);
  }

  async function handleSaveCareer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingCareer(true);
    setFeedback(null);

    try {
      const payload = {
        name: careerForm.name.trim(),
        ...(careerForm.slug.trim() ? { slug: careerForm.slug.trim() } : {}),
        description: careerForm.description.trim() || null,
        durationYears: Number(careerForm.durationYears),
      };

      if (editingCareerId) {
        await updateCareer(editingCareerId, payload);
        setFeedback({ type: 'ok', text: 'Carrera actualizada correctamente.' });
        showToast({ title: 'Carrera actualizada', variant: 'success' });
      } else {
        await createCareer(payload);
        setFeedback({ type: 'ok', text: 'Carrera creada correctamente.' });
        showToast({ title: 'Carrera creada', variant: 'success' });
      }

      resetCareerForm();
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al guardar la carrera.',
      });
    } finally {
      setSavingCareer(false);
    }
  }

  async function handleDeleteCareer(career: Career) {
    if (!window.confirm(`¿Eliminar la carrera "${career.name}"?`)) return;
    setFeedback(null);
    try {
      await deleteCareer(career.id);
      if (editingCareerId === career.id) resetCareerForm();
      setFeedback({ type: 'ok', text: 'Carrera eliminada.' });
      showToast({ title: 'Carrera eliminada', variant: 'info' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al eliminar la carrera.',
      });
    }
  }

  // ── Subject handlers ─────────────────────────────────────

  function startEditSubject(subject: AdminSubject) {
    setEditingSubjectId(subject.id);
    setSubjectForm({
      name: subject.name,
      slug: subject.slug,
      description: subject.description ?? '',
      coverImageUrl: subject.coverImageUrl ?? '',
      year: subject.year,
      module: subject.module,
      careerIds: subject.careerIds,
    });
    setFeedback(null);
  }

  function resetSubjectForm() {
    setEditingSubjectId(null);
    setSubjectForm(EMPTY_SUBJECT_FORM);
  }

  function toggleSubjectCareer(careerId: string) {
    setSubjectForm((prev) => ({
      ...prev,
      careerIds: prev.careerIds.includes(careerId)
        ? prev.careerIds.filter((id) => id !== careerId)
        : [...prev.careerIds, careerId],
    }));
  }

  async function handleSaveSubject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingSubject(true);
    setFeedback(null);

    try {
      const payload = {
        name: subjectForm.name.trim(),
        ...(subjectForm.slug.trim() ? { slug: subjectForm.slug.trim() } : {}),
        description: subjectForm.description.trim() || null,
        coverImageUrl: subjectForm.coverImageUrl.trim() || null,
        year: Number(subjectForm.year),
        module: Number(subjectForm.module),
        careerIds: subjectForm.careerIds,
      };

      if (editingSubjectId) {
        await updateSubject(editingSubjectId, payload);
        setFeedback({ type: 'ok', text: 'Materia actualizada correctamente.' });
        showToast({ title: 'Materia actualizada', variant: 'success' });
      } else {
        await createSubject(payload);
        setFeedback({
          type: 'ok',
          text: 'Materia creada con sus 5 secciones canónicas.',
        });
        showToast({ title: 'Materia creada', variant: 'success' });
      }

      resetSubjectForm();
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al guardar la materia.',
      });
    } finally {
      setSavingSubject(false);
    }
  }

  async function handleDeleteSubject(subject: AdminSubject) {
    if (!window.confirm(`¿Eliminar la materia "${subject.name}"?`)) return;
    setFeedback(null);
    try {
      await deleteSubject(subject.id);
      if (editingSubjectId === subject.id) resetSubjectForm();
      setFeedback({ type: 'ok', text: 'Materia eliminada.' });
      showToast({ title: 'Materia eliminada', variant: 'info' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error al eliminar la materia.',
      });
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-2 text-xs font-medium text-foreground-muted hover:text-foreground"
          >
            ← Volver al sitio
          </button>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
            <h1 className="font-montserrat text-2xl font-semibold text-foreground">
              Panel de Administración
            </h1>
          </div>
          <p className="mt-1 text-xs text-foreground-muted">
            Sesión iniciada como {user.name} ({user.email})
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('subjects')}
            className={[
              'h-10 rounded-xl px-4 text-sm font-medium transition',
              tab === 'subjects'
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-surface text-foreground-muted hover:text-foreground',
            ].join(' ')}
          >
            Materias ({subjects.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('careers')}
            className={[
              'h-10 rounded-xl px-4 text-sm font-medium transition',
              tab === 'careers'
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-surface text-foreground-muted hover:text-foreground',
            ].join(' ')}
          >
            Carreras ({careers.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={[
            'mt-5 rounded-xl border px-4 py-3 text-sm',
            feedback.type === 'ok'
              ? 'border-success/30 bg-success/10 text-foreground'
              : 'border-danger/30 bg-danger/10 text-danger',
          ].join(' ')}
        >
          {feedback.text}
        </div>
      )}

      {tab === 'subjects' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Formulario Materia */}
          <form
            onSubmit={handleSaveSubject}
            className="space-y-4 rounded-2xl border border-border bg-surface p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                {editingSubjectId ? 'Editar materia' : 'Nueva materia'}
              </h2>
              {editingSubjectId && (
                <button
                  type="button"
                  onClick={resetSubjectForm}
                  className="text-xs text-foreground-muted hover:text-foreground"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div>
              <label htmlFor="sub-name" className="block text-xs font-medium text-foreground">
                Nombre *
              </label>
              <input
                id="sub-name"
                type="text"
                required
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                placeholder="Ej: Programación 2"
                className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sub-slug" className="block text-xs font-medium text-foreground">
                Slug (opcional, se genera automático)
              </label>
              <input
                id="sub-slug"
                type="text"
                value={subjectForm.slug}
                onChange={(e) => setSubjectForm({ ...subjectForm, slug: e.target.value })}
                placeholder="programacion-2"
                className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sub-year" className="block text-xs font-medium text-foreground">
                  Año *
                </label>
                <input
                  id="sub-year"
                  type="number"
                  min={1}
                  max={7}
                  required
                  value={subjectForm.year}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, year: Number(e.target.value) })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sub-module" className="block text-xs font-medium text-foreground">
                  Módulo / Cuatrimestre *
                </label>
                <input
                  id="sub-module"
                  type="number"
                  min={1}
                  max={12}
                  required
                  value={subjectForm.module}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, module: Number(e.target.value) })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sub-desc" className="block text-xs font-medium text-foreground">
                Descripción
              </label>
              <textarea
                id="sub-desc"
                rows={3}
                value={subjectForm.description}
                onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
                placeholder="Contenidos principales de la materia..."
                className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sub-cover" className="block text-xs font-medium text-foreground">
                URL de imagen de portada (opcional)
              </label>
              <input
                id="sub-cover"
                type="url"
                value={subjectForm.coverImageUrl}
                onChange={(e) =>
                  setSubjectForm({ ...subjectForm, coverImageUrl: e.target.value })
                }
                placeholder="https://..."
                className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-foreground">
                Carreras asociadas
              </span>
              {careers.length === 0 ? (
                <p className="mt-1 text-xs text-foreground-muted">
                  Primero creá al menos una carrera en la pestaña Carreras.
                </p>
              ) : (
                <div className="mt-2 flex flex-col gap-2">
                  {careers.map((career) => (
                    <label
                      key={career.id}
                      className="flex cursor-pointer items-center gap-2 text-xs text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={subjectForm.careerIds.includes(career.id)}
                        onChange={() => toggleSubjectCareer(career.id)}
                        className="size-4 rounded border-border"
                      />
                      <span>{career.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={savingSubject}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-on-primary transition hover:bg-primary-hover disabled:opacity-60"
            >
              <Plus className="size-4" aria-hidden="true" />
              {savingSubject
                ? 'Guardando...'
                : editingSubjectId
                  ? 'Guardar cambios'
                  : 'Crear materia'}
            </button>
          </form>

          {/* Listado Materias */}
          <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
            <h2 className="text-base font-semibold text-foreground">Materias cargadas</h2>
            {loading ? (
              <AdminListSkeleton rows={4} />
            ) : subjects.length === 0 ? (
              <p className="mt-4 text-sm text-foreground-muted">No hay materias todavía.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {subjects.map((subject) => (
                  <li
                    key={subject.id}
                    className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{subject.name}</p>
                      <p className="mt-0.5 text-xs text-foreground-muted">
                        Año {subject.year} · Módulo {subject.module} · /{subject.slug}
                      </p>
                      {subject.careerIds.length > 0 && (
                        <p className="mt-1 text-xs text-foreground-faint">
                          {subject.careerIds
                            .map((cid) => careers.find((c) => c.id === cid)?.name)
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditSubject(subject)}
                        aria-label={`Editar ${subject.name}`}
                        className="rounded-lg p-2 text-foreground-muted hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubject(subject)}
                        aria-label={`Eliminar ${subject.name}`}
                        className="rounded-lg p-2 text-foreground-muted hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'careers' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Formulario Carrera */}
          <form
            onSubmit={handleSaveCareer}
            className="space-y-4 rounded-2xl border border-border bg-surface p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                {editingCareerId ? 'Editar carrera' : 'Nueva carrera'}
              </h2>
              {editingCareerId && (
                <button
                  type="button"
                  onClick={resetCareerForm}
                  className="text-xs text-foreground-muted hover:text-foreground"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div>
              <label htmlFor="car-name" className="block text-xs font-medium text-foreground">
                Nombre *
              </label>
              <input
                id="car-name"
                type="text"
                required
                value={careerForm.name}
                onChange={(e) => setCareerForm({ ...careerForm, name: e.target.value })}
                placeholder="Ej: Ingeniería en Computación"
                className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="car-slug" className="block text-xs font-medium text-foreground">
                Slug (opcional, se genera automático)
              </label>
              <input
                id="car-slug"
                type="text"
                value={careerForm.slug}
                onChange={(e) => setCareerForm({ ...careerForm, slug: e.target.value })}
                placeholder="ingenieria-en-computacion"
                className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="car-years" className="block text-xs font-medium text-foreground">
                Duración (años) *
              </label>
              <input
                id="car-years"
                type="number"
                min={1}
                max={10}
                required
                value={careerForm.durationYears}
                onChange={(e) =>
                  setCareerForm({ ...careerForm, durationYears: Number(e.target.value) })
                }
                className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="car-desc" className="block text-xs font-medium text-foreground">
                Descripción
              </label>
              <textarea
                id="car-desc"
                rows={3}
                value={careerForm.description}
                onChange={(e) => setCareerForm({ ...careerForm, description: e.target.value })}
                placeholder="Breve descripción de la carrera..."
                className="mt-1 w-full rounded-xl border border-border bg-background p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingCareer}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-on-primary transition hover:bg-primary-hover disabled:opacity-60"
            >
              <Plus className="size-4" aria-hidden="true" />
              {savingCareer
                ? 'Guardando...'
                : editingCareerId
                  ? 'Guardar cambios'
                  : 'Crear carrera'}
            </button>
          </form>

          {/* Listado Carreras */}
          <div className="rounded-2xl border border-border bg-surface p-5 lg:col-span-7">
            <h2 className="text-base font-semibold text-foreground">Carreras cargadas</h2>
            {loading ? (
              <AdminListSkeleton rows={3} />
            ) : careers.length === 0 ? (
              <p className="mt-4 text-sm text-foreground-muted">No hay carreras todavía.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {careers.map((career) => (
                  <li
                    key={career.id}
                    className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{career.name}</p>
                      <p className="mt-0.5 text-xs text-foreground-muted">
                        {career.durationYears} años · {career.subjectCount ?? 0} materias · /
                        {career.slug}
                      </p>
                      {career.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-foreground-faint">
                          {career.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditCareer(career)}
                        aria-label={`Editar ${career.name}`}
                        className="rounded-lg p-2 text-foreground-muted hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCareer(career)}
                        aria-label={`Eliminar ${career.name}`}
                        className="rounded-lg p-2 text-foreground-muted hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
