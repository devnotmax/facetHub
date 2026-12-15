import { and, asc, count, desc, eq, ilike, or } from 'drizzle-orm';
import type { FastifyPluginAsync } from 'fastify';
import { getSessionUser, hasPremiumAccess } from '../auth/guard';
import { getCached, setCached } from '../cache/catalog-cache';
import { db } from '../db';
import {
  careers,
  exerciseSteps,
  practicalExercises,
  practicals,
  resources,
  subjectCareers,
  subjectPrerequisites,
  subjectSections,
  subjects,
} from '../db/schema';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id);
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

export const catalogRoutes: FastifyPluginAsync = async (app) => {
  const premiumThreshold = Number.parseInt(process.env.PREMIUM_THRESHOLD ?? '500', 10);

  // 1. GET /careers - Listado de carreras con cantidad de materias
  app.get('/careers', async () => {
    const cacheKey = 'careers:all';
    const cached = getCached<unknown[]>(cacheKey);
    if (cached) return cached;

    const rows = await db
      .select({
        id: careers.id,
        name: careers.name,
        slug: careers.slug,
        description: careers.description,
        durationYears: careers.durationYears,
        createdAt: careers.createdAt,
        subjectCount: count(subjectCareers.subjectId),
      })
      .from(careers)
      .leftJoin(subjectCareers, eq(careers.id, subjectCareers.careerId))
      .groupBy(careers.id)
      .orderBy(asc(careers.name));

    const result = rows.map((row) => ({
      ...row,
      subjectCount: Number(row.subjectCount),
    }));
    setCached(cacheKey, result);
    return result;
  });

  // 1b. GET /subjects - Listado general de materias (filtros opcionales: careerId, careerSlug, q)
  app.get<{
    Querystring: { careerId?: string; careerSlug?: string; q?: string };
  }>('/subjects', async (request, reply) => {
    const { careerId, careerSlug, q } = request.query;
    const normalizedQuery = q?.trim().slice(0, 100) ?? '';

    if (careerId && !isValidUuid(careerId)) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'ID de carrera inválido.',
        },
      });
    }

    const cacheKey = `subjects:${careerId ?? ''}:${careerSlug ?? ''}:${normalizedQuery}`;
    const cached = getCached<unknown[]>(cacheKey);
    if (cached) return cached;

    if (careerSlug) {
      const [career] = await db
        .select({ id: careers.id })
        .from(careers)
        .where(eq(careers.slug, careerSlug))
        .limit(1);

      if (!career) return [];

      const result = await db
        .select({
          id: subjects.id,
          name: subjects.name,
          slug: subjects.slug,
          description: subjects.description,
          coverImageUrl: subjects.coverImageUrl,
          year: subjects.year,
          module: subjects.module,
          careerId: subjects.careerId,
          resourceCount: subjects.resourceCount,
          createdAt: subjects.createdAt,
          updatedAt: subjects.updatedAt,
        })
        .from(subjects)
        .innerJoin(subjectCareers, eq(subjects.id, subjectCareers.subjectId))
        .where(eq(subjectCareers.careerId, career.id))
        .orderBy(asc(subjects.year), asc(subjects.module), asc(subjects.name));

      setCached(cacheKey, result);
      return result;
    }

    if (careerId) {
      const result = await db
        .select({
          id: subjects.id,
          name: subjects.name,
          slug: subjects.slug,
          description: subjects.description,
          coverImageUrl: subjects.coverImageUrl,
          year: subjects.year,
          module: subjects.module,
          careerId: subjects.careerId,
          resourceCount: subjects.resourceCount,
          createdAt: subjects.createdAt,
          updatedAt: subjects.updatedAt,
        })
        .from(subjects)
        .innerJoin(subjectCareers, eq(subjects.id, subjectCareers.subjectId))
        .where(eq(subjectCareers.careerId, careerId))
        .orderBy(asc(subjects.year), asc(subjects.module), asc(subjects.name));

      setCached(cacheKey, result);
      return result;
    }

    if (normalizedQuery.length > 0) {
      const pattern = `%${escapeLikePattern(normalizedQuery)}%`;
      const result = await db
        .select()
        .from(subjects)
        .where(or(ilike(subjects.name, pattern), ilike(subjects.description, pattern)))
        .orderBy(desc(subjects.resourceCount), asc(subjects.name));

      setCached(cacheKey, result);
      return result;
    }

    const result = await db
      .select()
      .from(subjects)
      .orderBy(desc(subjects.resourceCount), asc(subjects.year), asc(subjects.module), asc(subjects.name));

    setCached(cacheKey, result);
    return result;
  });

  // 2. GET /careers/:slug/subjects - Materias de una carrera
  app.get<{ Params: { slug: string } }>('/careers/:slug/subjects', async (request, reply) => {
    const { slug } = request.params;

    const [career] = await db.select().from(careers).where(eq(careers.slug, slug)).limit(1);

    if (!career) {
      return reply.status(404).send({
        error: {
          code: 'CAREER_NOT_FOUND',
          message: `Carrera '${slug}' no encontrada.`,
        },
      });
    }

    // Obtenemos las materias vinculadas mediante subjectCareers o carrera directa
    const careerSubjects = await db
      .select({
        id: subjects.id,
        name: subjects.name,
        slug: subjects.slug,
        description: subjects.description,
        coverImageUrl: subjects.coverImageUrl,
        year: subjects.year,
        module: subjects.module,
        resourceCount: subjects.resourceCount,
        createdAt: subjects.createdAt,
      })
      .from(subjects)
      .innerJoin(subjectCareers, eq(subjects.id, subjectCareers.subjectId))
      .where(eq(subjectCareers.careerId, career.id))
      .orderBy(asc(subjects.year), asc(subjects.module), asc(subjects.name));

    return careerSubjects;
  });

  // 3. GET /subjects/:slug - Detalle de materia con correlativas informativas
  app.get<{ Params: { slug: string } }>('/subjects/:slug', async (request, reply) => {
    const { slug } = request.params;

    const [subject] = await db.select().from(subjects).where(eq(subjects.slug, slug)).limit(1);

    if (!subject) {
      return reply.status(404).send({
        error: {
          code: 'SUBJECT_NOT_FOUND',
          message: `Materia '${slug}' no encontrada.`,
        },
      });
    }

    // Obtenemos las correlativas previas requeridas
    const prerequisites = await db
      .select({
        id: subjects.id,
        name: subjects.name,
        slug: subjects.slug,
      })
      .from(subjectPrerequisites)
      .innerJoin(subjects, eq(subjectPrerequisites.prerequisiteId, subjects.id))
      .where(eq(subjectPrerequisites.subjectId, subject.id));

    return {
      ...subject,
      prerequisites,
    };
  });

  // 4. GET /subjects/:slug/sections - Secciones canónicas de una materia
  app.get<{ Params: { slug: string } }>('/subjects/:slug/sections', async (request, reply) => {
    const { slug } = request.params;

    const [subject] = await db.select().from(subjects).where(eq(subjects.slug, slug)).limit(1);

    if (!subject) {
      return reply.status(404).send({
        error: {
          code: 'SUBJECT_NOT_FOUND',
          message: `Materia '${slug}' no encontrada.`,
        },
      });
    }

    const sections = await db
      .select()
      .from(subjectSections)
      .where(eq(subjectSections.subjectId, subject.id))
      .orderBy(asc(subjectSections.order));

    return sections;
  });

  // 5. GET /sections/:id/resources - Recursos de una sección
  app.get<{ Params: { id: string } }>('/sections/:id/resources', async (request, reply) => {
    const { id } = request.params;
    if (!isValidUuid(id)) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'ID de sección inválido.',
        },
      });
    }

    const [section] = await db
      .select()
      .from(subjectSections)
      .where(eq(subjectSections.id, id))
      .limit(1);

    if (!section) {
      return reply.status(404).send({
        error: {
          code: 'SECTION_NOT_FOUND',
          message: 'Sección no encontrada.',
        },
      });
    }

    const sessionUser = getSessionUser(request);
    const canAccessPremium = hasPremiumAccess(sessionUser, premiumThreshold);

    if (section.isPremium && !canAccessPremium) {
      return reply.status(403).send({
        error: {
          code: 'PREMIUM_REQUIRED',
          message: 'Necesitás ser usuario donante o alcanzar el umbral de puntos para acceder a esta sección.',
        },
      });
    }

    const sectionResources = await db
      .select()
      .from(resources)
      .where(and(eq(resources.sectionId, id), eq(resources.status, 'approved')))
      .orderBy(asc(resources.title));

    return sectionResources.map((resource) => {
      if (resource.isPremium && !canAccessPremium) {
        return {
          ...resource,
          fileId: null,
          externalUrl: null,
          isLocked: true,
        };
      }
      return {
        ...resource,
        isLocked: false,
      };
    });
  });

  // 6. GET /practicals/:id - Trabajo Práctico con filtrado backend de pasos premium
  app.get<{ Params: { id: string } }>('/practicals/:id', async (request, reply) => {
    const { id } = request.params;
    if (!isValidUuid(id)) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'ID de trabajo práctico inválido.',
        },
      });
    }

    const [practical] = await db
      .select()
      .from(practicals)
      .where(eq(practicals.id, id))
      .limit(1);

    if (!practical) {
      return reply.status(404).send({
        error: {
          code: 'PRACTICAL_NOT_FOUND',
          message: 'Trabajo práctico no encontrado.',
        },
      });
    }

    // Verificación de autorización de contenido premium en backend (solo sesión firmada)
    const sessionUser = getSessionUser(request);
    const canAccessPremium = hasPremiumAccess(sessionUser, premiumThreshold);

    // Buscamos los ejercicios del práctico
    const exercises = await db
      .select()
      .from(practicalExercises)
      .where(eq(practicalExercises.practicalId, practical.id))
      .orderBy(asc(practicalExercises.number));

    // Para cada ejercicio buscamos sus pasos y aplicamos el guard de seguridad backend
    const exercisesWithSteps = await Promise.all(
      exercises.map(async (exercise) => {
        const steps = await db
          .select()
          .from(exerciseSteps)
          .where(eq(exerciseSteps.exerciseId, exercise.id))
          .orderBy(asc(exerciseSteps.order));

        const sanitizedSteps = steps.map((step) => {
          if (!canAccessPremium) {
            // SEGURIDAD: Nunca enviar explicación ni código a usuarios sin acceso
            return {
              id: step.id,
              exerciseId: step.exerciseId,
              order: step.order,
              title: step.title,
              language: step.language,
              isLocked: true,
              explanation: null,
              codeSnippet: null,
            };
          }

          return {
            id: step.id,
            exerciseId: step.exerciseId,
            order: step.order,
            title: step.title,
            language: step.language,
            isLocked: false,
            explanation: step.explanation,
            codeSnippet: step.codeSnippet,
          };
        });

        return {
          ...exercise,
          steps: sanitizedSteps,
        };
      })
    );

    return {
      ...practical,
      exercises: exercisesWithSteps,
    };
  });
};
