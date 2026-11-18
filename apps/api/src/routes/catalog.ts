import { asc, eq } from 'drizzle-orm';
import type { FastifyPluginAsync } from 'fastify';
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
  users,
} from '../db/schema';

export const catalogRoutes: FastifyPluginAsync = async (app) => {
  const premiumThreshold = Number.parseInt(process.env.PREMIUM_THRESHOLD ?? '500', 10);

  // 1. GET /careers - Listado de carreras
  app.get('/careers', async () => {
    const allCareers = await db.select().from(careers).orderBy(asc(careers.name));
    return allCareers;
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

    const sectionResources = await db
      .select()
      .from(resources)
      .where(eq(resources.sectionId, id))
      .orderBy(asc(resources.title));

    return sectionResources;
  });

  // 6. GET /practicals/:id - Trabajo Práctico con filtrado backend de pasos premium
  app.get<{ Params: { id: string } }>('/practicals/:id', async (request, reply) => {
    const { id } = request.params;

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

    // Verificación de autorización de contenido premium en backend
    const userIdHeader = request.headers['x-user-id'];
    let hasPremiumAccess = false;

    if (userIdHeader && typeof userIdHeader === 'string') {
      const [user] = await db
        .select({
          isDonor: users.isDonor,
          points: users.points,
          role: users.role,
        })
        .from(users)
        .where(eq(users.id, userIdHeader))
        .limit(1);

      if (user) {
        hasPremiumAccess =
          user.role === 'admin' ||
          user.role === 'moderator' ||
          user.isDonor ||
          user.points >= premiumThreshold;
      }
    }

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
          if (!hasPremiumAccess) {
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
