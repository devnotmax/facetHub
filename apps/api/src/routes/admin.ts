import { asc, eq, inArray } from 'drizzle-orm';
import type { FastifyPluginAsync } from 'fastify';
import {
  createCareerSchema,
  createSubjectSchema,
  updateCareerSchema,
  updateSubjectSchema,
} from '@facet/shared';
import { requireAdmin } from '../auth/guard';
import { invalidateCatalogCache } from '../cache/catalog-cache';
import { db } from '../db';
import { careers, subjectCareers, subjectSections, subjects } from '../db/schema';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id);
}

function toSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CANONICAL_SECTIONS = [
  { name: 'Programa de la materia', slug: 'programa', order: 1, isPremium: false },
  { name: 'Bibliografía sugerida', slug: 'bibliografia', order: 2, isPremium: false },
  { name: 'Apuntes', slug: 'apuntes', order: 3, isPremium: false },
  { name: 'Teoría de la cátedra', slug: 'teoria', order: 4, isPremium: false },
  { name: 'Trabajos Prácticos', slug: 'trabajos-practicos', order: 5, isPremium: true },
] as const;

export const adminRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireAdmin);

  // ==================== CAREERS CRUD ====================

  // POST /admin/careers
  app.post('/admin/careers', async (request, reply) => {
    const parsed = createCareerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos de carrera inválidos.',
        },
      });
    }

    const slug = parsed.data.slug ?? toSlug(parsed.data.name);
    if (!slug) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'No se pudo generar un slug válido a partir del nombre.',
        },
      });
    }

    const [existing] = await db
      .select({ id: careers.id })
      .from(careers)
      .where(eq(careers.slug, slug))
      .limit(1);

    if (existing) {
      return reply.status(409).send({
        error: {
          code: 'SLUG_ALREADY_EXISTS',
          message: `Ya existe una carrera con el slug '${slug}'.`,
        },
      });
    }

    const [created] = await db
      .insert(careers)
      .values({
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        durationYears: parsed.data.durationYears,
      })
      .returning();

    invalidateCatalogCache();
    return reply.status(201).send(created);
  });

  // PATCH /admin/careers/:id
  app.patch<{ Params: { id: string } }>('/admin/careers/:id', async (request, reply) => {
    if (!isValidUuid(request.params.id)) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'ID de carrera inválido.' },
      });
    }
    const id = request.params.id;

    const parsed = updateCareerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos inválidos para actualizar.',
        },
      });
    }

    const [current] = await db
      .select()
      .from(careers)
      .where(eq(careers.id, id))
      .limit(1);

    if (!current) {
      return reply.status(404).send({
        error: { code: 'CAREER_NOT_FOUND', message: 'Carrera no encontrada.' },
      });
    }

    const nextSlug = parsed.data.slug;
    if (nextSlug && nextSlug !== current.slug) {
      const [conflict] = await db
        .select({ id: careers.id })
        .from(careers)
        .where(eq(careers.slug, nextSlug))
        .limit(1);
      if (conflict) {
        return reply.status(409).send({
          error: {
            code: 'SLUG_ALREADY_EXISTS',
            message: `Ya existe una carrera con el slug '${nextSlug}'.`,
          },
        });
      }
    }

    const [updated] = await db
      .update(careers)
      .set({
        ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
        ...(parsed.data.slug !== undefined ? { slug: parsed.data.slug } : {}),
        ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
        ...(parsed.data.durationYears !== undefined
          ? { durationYears: parsed.data.durationYears }
          : {}),
      })
      .where(eq(careers.id, id))
      .returning();

    invalidateCatalogCache();
    return updated;
  });

  // DELETE /admin/careers/:id
  app.delete<{ Params: { id: string } }>('/admin/careers/:id', async (request, reply) => {
    if (!isValidUuid(request.params.id)) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'ID de carrera inválido.' },
      });
    }

    const [deleted] = await db
      .delete(careers)
      .where(eq(careers.id, request.params.id))
      .returning({ id: careers.id });

    if (!deleted) {
      return reply.status(404).send({
        error: { code: 'CAREER_NOT_FOUND', message: 'Carrera no encontrada.' },
      });
    }

    invalidateCatalogCache();
    return { ok: true, id: deleted.id };
  });

  // ==================== SUBJECTS CRUD ====================

  // GET /admin/subjects - Listado completo con careerIds asociados
  app.get('/admin/subjects', async () => {
    const allSubjects = await db
      .select()
      .from(subjects)
      .orderBy(asc(subjects.year), asc(subjects.module), asc(subjects.name));

    const links = await db.select().from(subjectCareers);
    const careersBySubject = new Map<string, string[]>();
    for (const link of links) {
      const list = careersBySubject.get(link.subjectId) ?? [];
      list.push(link.careerId);
      careersBySubject.set(link.subjectId, list);
    }

    return allSubjects.map((subject) => {
      const linked = careersBySubject.get(subject.id) ?? [];
      const careerIds =
        subject.careerId && !linked.includes(subject.careerId)
          ? [subject.careerId, ...linked]
          : linked;
      return {
        ...subject,
        careerIds,
      };
    });
  });

  // POST /admin/subjects
  app.post('/admin/subjects', async (request, reply) => {
    const parsed = createSubjectSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos de materia inválidos.',
        },
      });
    }

    const slug = parsed.data.slug ?? toSlug(parsed.data.name);
    if (!slug) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'No se pudo generar un slug válido a partir del nombre.',
        },
      });
    }

    const [existing] = await db
      .select({ id: subjects.id })
      .from(subjects)
      .where(eq(subjects.slug, slug))
      .limit(1);

    if (existing) {
      return reply.status(409).send({
        error: {
          code: 'SLUG_ALREADY_EXISTS',
          message: `Ya existe una materia con el slug '${slug}'.`,
        },
      });
    }

    const uniqueCareerIds = Array.from(
      new Set([
        ...(parsed.data.careerIds ?? []),
        ...(parsed.data.careerId ? [parsed.data.careerId] : []),
      ])
    );

    if (uniqueCareerIds.length > 0) {
      const validCareers = await db
        .select({ id: careers.id })
        .from(careers)
        .where(inArray(careers.id, uniqueCareerIds));
      if (validCareers.length !== uniqueCareerIds.length) {
        return reply.status(400).send({
          error: {
            code: 'INVALID_CAREER',
            message: 'Alguna de las carreras seleccionadas no existe.',
          },
        });
      }
    }

    const primaryCareerId = parsed.data.careerId ?? uniqueCareerIds[0] ?? null;

    const created = await db.transaction(async (tx) => {
      const [subject] = await tx
        .insert(subjects)
        .values({
          name: parsed.data.name,
          slug,
          description: parsed.data.description ?? null,
          coverImageUrl: parsed.data.coverImageUrl ?? null,
          year: parsed.data.year,
          module: parsed.data.module,
          careerId: primaryCareerId,
          resourceCount: 0,
        })
        .returning();

      if (!subject) {
        throw new Error('No se pudo crear la materia.');
      }

      if (uniqueCareerIds.length > 0) {
        await tx.insert(subjectCareers).values(
          uniqueCareerIds.map((careerId) => ({
            subjectId: subject.id,
            careerId,
          }))
        );
      }

      await tx.insert(subjectSections).values(
        CANONICAL_SECTIONS.map((section) => ({
          subjectId: subject.id,
          name: section.name,
          slug: section.slug,
          order: section.order,
          isPremium: section.isPremium,
        }))
      );

      return {
        ...subject,
        careerIds: uniqueCareerIds,
      };
    });

    invalidateCatalogCache();
    return reply.status(201).send(created);
  });

  // PATCH /admin/subjects/:id
  app.patch<{ Params: { id: string } }>('/admin/subjects/:id', async (request, reply) => {
    if (!isValidUuid(request.params.id)) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'ID de materia inválido.' },
      });
    }
    const id = request.params.id;

    const parsed = updateSubjectSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos inválidos para actualizar.',
        },
      });
    }

    const [current] = await db
      .select()
      .from(subjects)
      .where(eq(subjects.id, id))
      .limit(1);

    if (!current) {
      return reply.status(404).send({
        error: { code: 'SUBJECT_NOT_FOUND', message: 'Materia no encontrada.' },
      });
    }

    if (parsed.data.slug && parsed.data.slug !== current.slug) {
      const [conflict] = await db
        .select({ id: subjects.id })
        .from(subjects)
        .where(eq(subjects.slug, parsed.data.slug))
        .limit(1);
      if (conflict) {
        return reply.status(409).send({
          error: {
            code: 'SLUG_ALREADY_EXISTS',
            message: `Ya existe una materia con el slug '${parsed.data.slug}'.`,
          },
        });
      }
    }

    const nextCareerIds =
      parsed.data.careerIds !== undefined
        ? Array.from(new Set(parsed.data.careerIds))
        : undefined;

    if (nextCareerIds && nextCareerIds.length > 0) {
      const validCareers = await db
        .select({ id: careers.id })
        .from(careers)
        .where(inArray(careers.id, nextCareerIds));
      if (validCareers.length !== nextCareerIds.length) {
        return reply.status(400).send({
          error: {
            code: 'INVALID_CAREER',
            message: 'Alguna de las carreras seleccionadas no existe.',
          },
        });
      }
    }

    const updated = await db.transaction(async (tx) => {
      const primaryCareerId =
        parsed.data.careerId !== undefined
          ? parsed.data.careerId
          : nextCareerIds !== undefined
            ? (nextCareerIds[0] ?? null)
            : undefined;

      const [subject] = await tx
        .update(subjects)
        .set({
          ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
          ...(parsed.data.slug !== undefined ? { slug: parsed.data.slug } : {}),
          ...(parsed.data.description !== undefined
            ? { description: parsed.data.description }
            : {}),
          ...(parsed.data.coverImageUrl !== undefined
            ? { coverImageUrl: parsed.data.coverImageUrl }
            : {}),
          ...(parsed.data.year !== undefined ? { year: parsed.data.year } : {}),
          ...(parsed.data.module !== undefined ? { module: parsed.data.module } : {}),
          ...(primaryCareerId !== undefined ? { careerId: primaryCareerId } : {}),
          updatedAt: new Date(),
        })
        .where(eq(subjects.id, id))
        .returning();

      if (nextCareerIds !== undefined) {
        await tx.delete(subjectCareers).where(eq(subjectCareers.subjectId, id));
        if (nextCareerIds.length > 0) {
          await tx.insert(subjectCareers).values(
            nextCareerIds.map((careerId) => ({
              subjectId: id,
              careerId,
            }))
          );
        }
      }

      const links = await tx
        .select({ careerId: subjectCareers.careerId })
        .from(subjectCareers)
        .where(eq(subjectCareers.subjectId, id));

      return {
        ...subject,
        careerIds: links.map((l) => l.careerId),
      };
    });

    invalidateCatalogCache();
    return updated;
  });

  // DELETE /admin/subjects/:id
  app.delete<{ Params: { id: string } }>('/admin/subjects/:id', async (request, reply) => {
    if (!isValidUuid(request.params.id)) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'ID de materia inválido.' },
      });
    }

    const [deleted] = await db
      .delete(subjects)
      .where(eq(subjects.id, request.params.id))
      .returning({ id: subjects.id });

    if (!deleted) {
      return reply.status(404).send({
        error: { code: 'SUBJECT_NOT_FOUND', message: 'Materia no encontrada.' },
      });
    }

    invalidateCatalogCache();
    return { ok: true, id: deleted.id };
  });
};
