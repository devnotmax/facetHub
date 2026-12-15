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

// --- Auth ---
export const userRoleSchema = z.enum(['user', 'moderator', 'admin']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const authUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: userRoleSchema,
  isDonor: z.boolean(),
  points: z.number().int(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

export const loginRequestSchema = z.object({
  email: z.string().trim().email('Ingresá un email válido'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const registerRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Ingresá tu nombre (mínimo 2 caracteres)')
    .max(100, 'El nombre no puede superar los 100 caracteres'),
  lastName: z
    .string()
    .trim()
    .max(100, 'El apellido no puede superar los 100 caracteres')
    .optional(),
  email: z
    .string()
    .trim()
    .email('Ingresá un email válido')
    .max(255, 'El email es demasiado largo'),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(128, 'La contraseña no puede superar los 128 caracteres'),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;

// --- Careers ---
export const careerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable().optional(),
  durationYears: z.number().int(),
  subjectCount: z.number().int().nonnegative().optional(),
  createdAt: z.string().datetime().optional(),
});

export type Career = z.infer<typeof careerSchema>;

export const createCareerSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(255),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo puede contener minúsculas, números y guiones')
    .optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  durationYears: z.number().int().min(1).max(10).default(3),
});

export type CreateCareerInput = z.infer<typeof createCareerSchema>;

export const updateCareerSchema = createCareerSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Debés enviar al menos un campo para actualizar' }
);

export type UpdateCareerInput = z.infer<typeof updateCareerSchema>;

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

export const createSubjectSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(255),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo puede contener minúsculas, números y guiones')
    .optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  coverImageUrl: z.string().trim().url('URL de portada inválida').nullable().optional(),
  year: z.number().int().min(1).max(7),
  module: z.number().int().min(1).max(12),
  careerId: z.string().uuid().nullable().optional(),
  careerIds: z.array(z.string().uuid()).optional(),
  prerequisiteIds: z.array(z.string().uuid()).optional(),
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;

export const updateSubjectSchema = createSubjectSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Debés enviar al menos un campo para actualizar' }
);

export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;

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
