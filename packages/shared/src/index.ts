import { z } from 'zod';

// --- Error uniforme (Sección 6 AGENTS.md) ---
export const apiErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;

// --- Health Check ---
export const healthCheckResponseSchema = z.object({
  status: z.literal('ok'),
  uptime: z.number().nonnegative(),
  timestamp: z.string().datetime(),
});

export type HealthCheckResponse = z.infer<typeof healthCheckResponseSchema>;

// --- Careers ---
export const careerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  durationYears: z.number().int(),
  createdAt: z.string().datetime().optional(),
});

export type Career = z.infer<typeof careerSchema>;

// --- Subjects ---
export const subjectPrerequisiteSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
});

export type SubjectPrerequisite = z.infer<typeof subjectPrerequisiteSchema>;

export const subjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  coverImageUrl: z.string().nullable().optional(),
  year: z.number().int(),
  module: z.number().int(),
  careerId: z.string().uuid().nullable().optional(),
  resourceCount: z.number().int(),
  prerequisites: z.array(subjectPrerequisiteSchema).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type Subject = z.infer<typeof subjectSchema>;

// --- Subject Sections ---
export const subjectSectionSchema = z.object({
  id: z.string().uuid(),
  subjectId: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  order: z.number().int(),
  isPremium: z.boolean(),
  createdAt: z.string().datetime().optional(),
});

export type SubjectSection = z.infer<typeof subjectSectionSchema>;

// --- Resources ---
export const resourceSchema = z.object({
  id: z.string().uuid(),
  subjectId: z.string().uuid(),
  sectionId: z.string().uuid(),
  type: z.enum([
    'theory',
    'summary',
    'practice',
    'exam',
    'video',
    'notes',
    'code',
    'bibliography',
    'syllabus',
  ]),
  title: z.string(),
  description: z.string().nullable().optional(),
  fileId: z.string().uuid().nullable().optional(),
  externalUrl: z.string().nullable().optional(),
  authorId: z.string().uuid().nullable().optional(),
  status: z.enum(['pending', 'approved', 'rejected']),
  views: z.number().int(),
  isPremium: z.boolean(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type Resource = z.infer<typeof resourceSchema>;

// --- Practical & Exercises (con protección de backend para pasos premium) ---
export const exerciseStepSchema = z.object({
  id: z.string().uuid(),
  exerciseId: z.string().uuid(),
  order: z.number().int(),
  title: z.string(),
  // Si está bloqueado, explanation y codeSnippet son null para proteger el contenido
  isLocked: z.boolean(),
  explanation: z.string().nullable(),
  codeSnippet: z.string().nullable(),
  language: z.string().default('c'),
});

export type ExerciseStep = z.infer<typeof exerciseStepSchema>;

export const practicalExerciseSchema = z.object({
  id: z.string().uuid(),
  practicalId: z.string().uuid(),
  number: z.number().int(),
  title: z.string(),
  description: z.string().nullable().optional(),
  steps: z.array(exerciseStepSchema),
});

export type PracticalExercise = z.infer<typeof practicalExerciseSchema>;

export const practicalDetailSchema = z.object({
  id: z.string().uuid(),
  subjectId: z.string().uuid(),
  number: z.number().int(),
  title: z.string(),
  pdfEnunciadoFileId: z.string().uuid().nullable().optional(),
  githubRepoUrl: z.string().nullable().optional(),
  exercises: z.array(practicalExerciseSchema),
});

export type PracticalDetail = z.infer<typeof practicalDetailSchema>;
