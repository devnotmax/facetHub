import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

// --- Users (esqueleto para MVP y relaciones) ---
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  googleId: varchar('google_id', { length: 255 }).unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash'),
  name: varchar('name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }),
  alias: varchar('alias', { length: 100 }),
  avatarUrl: text('avatar_url'),
  careerId: uuid('career_id'),
  role: varchar('role', { length: 20 }).default('user').notNull(),
  points: integer('points').default(0).notNull(),
  isDonor: boolean('is_donor').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Careers ---
export const careers = pgTable('careers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  durationYears: integer('duration_years').default(3).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Subjects ---
export const subjects = pgTable('subjects', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  coverImageUrl: text('cover_image_url'),
  year: integer('year').notNull(),
  module: integer('module').notNull(),
  careerId: uuid('career_id').references(() => careers.id, { onDelete: 'cascade' }),
  resourceCount: integer('resource_count').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Subject Careers (relación N:M) ---
export const subjectCareers = pgTable(
  'subject_careers',
  {
    subjectId: uuid('subject_id')
      .references(() => subjects.id, { onDelete: 'cascade' })
      .notNull(),
    careerId: uuid('career_id')
      .references(() => careers.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.subjectId, table.careerId] }),
  ]
);

// --- Subject Prerequisites (Correlativas previas N:M) ---
export const subjectPrerequisites = pgTable(
  'subject_prerequisites',
  {
    subjectId: uuid('subject_id')
      .references(() => subjects.id, { onDelete: 'cascade' })
      .notNull(),
    prerequisiteId: uuid('prerequisite_id')
      .references(() => subjects.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.subjectId, table.prerequisiteId] }),
  ]
);

// --- Subject Sections (Carpetas temáticas de cada materia) ---
export const subjectSections = pgTable('subject_sections', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectId: uuid('subject_id')
    .references(() => subjects.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  order: integer('order').default(0).notNull(),
  isPremium: boolean('is_premium').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Files ---
export const files = pgTable('files', {
  id: uuid('id').defaultRandom().primaryKey(),
  storageKey: text('storage_key').notNull(),
  sha256: varchar('sha256', { length: 64 }).notNull(),
  size: integer('size').notNull(),
  mimeType: varchar('mime_type', { length: 128 }).notNull(),
  originalName: varchar('original_name', { length: 255 }).notNull(),
  scannedAt: timestamp('scanned_at', { withTimezone: true }),
  scanResult: varchar('scan_result', { length: 32 }).default('pending').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Resources ---
export const resources = pgTable('resources', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectId: uuid('subject_id')
    .references(() => subjects.id, { onDelete: 'cascade' })
    .notNull(),
  sectionId: uuid('section_id')
    .references(() => subjectSections.id, { onDelete: 'cascade' })
    .notNull(),
  type: varchar('type', { length: 32 }).notNull(), // theory, summary, practice, exam, video, notes, code, bibliography, syllabus
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  fileId: uuid('file_id').references(() => files.id, { onDelete: 'set null' }),
  externalUrl: text('external_url'),
  authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
  status: varchar('status', { length: 32 }).default('pending').notNull(), // pending, approved, rejected
  views: integer('views').default(0).notNull(),
  isPremium: boolean('is_premium').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Practicals (Trabajos Prácticos) ---
export const practicals = pgTable('practicals', {
  id: uuid('id').defaultRandom().primaryKey(),
  subjectId: uuid('subject_id')
    .references(() => subjects.id, { onDelete: 'cascade' })
    .notNull(),
  number: integer('number').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  pdfEnunciadoFileId: uuid('pdf_enunciado_file_id').references(() => files.id, {
    onDelete: 'set null',
  }),
  githubRepoUrl: text('github_repo_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Practical Exercises ---
export const practicalExercises = pgTable('practical_exercises', {
  id: uuid('id').defaultRandom().primaryKey(),
  practicalId: uuid('practical_id')
    .references(() => practicals.id, { onDelete: 'cascade' })
    .notNull(),
  number: integer('number').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Exercise Steps (Pasos didácticos con código C) ---
export const exerciseSteps = pgTable('exercise_steps', {
  id: uuid('id').defaultRandom().primaryKey(),
  exerciseId: uuid('exercise_id')
    .references(() => practicalExercises.id, { onDelete: 'cascade' })
    .notNull(),
  order: integer('order').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  explanation: text('explanation').notNull(),
  codeSnippet: text('code_snippet').notNull(),
  language: varchar('language', { length: 32 }).default('c').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
