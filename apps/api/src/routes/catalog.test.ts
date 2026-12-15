import { afterAll, assert, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app';
import { SESSION_COOKIE_NAME, signSession } from '../auth/session';
import { db } from '../db';
import { practicals, subjectSections, users } from '../db/schema';
import { eq } from 'drizzle-orm';

describe('Catalog Endpoints', () => {
  let app: FastifyInstance;
  let donorUserId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();

    // Crear un usuario donante de prueba para el test de acceso premium
    const [donor] = await db
      .insert(users)
      .values({
        email: 'donor_test@facet.unt.edu.ar',
        name: 'Estudiante',
        lastName: 'Donante',
        isDonor: true,
        points: 100,
        role: 'user',
      })
      .returning();

    assert(donor, 'El usuario donante debe existir');
    donorUserId = donor.id;
  });

  afterAll(async () => {
    if (donorUserId) {
      await db.delete(users).where(eq(users.id, donorUserId));
    }
    await app.close();
  });

  it('GET /careers devuelve la lista de carreras', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/careers',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body.some((c: { slug: string }) => c.slug === 'programacion')).toBe(true);
  });

  it('GET /careers/programacion/subjects devuelve las materias de la carrera', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/careers/programacion/subjects',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.some((s: { slug: string }) => s.slug === 'programacion-1')).toBe(true);
  });

  it('GET /subjects/programacion-1 devuelve detalle y correlativas informativas', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/subjects/programacion-1',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.name).toBe('Programación 1');
    expect(body.module).toBe(2);
    expect(body.year).toBe(1);
    expect(Array.isArray(body.prerequisites)).toBe(true);
    expect(
      body.prerequisites.some((p: { slug: string }) => p.slug === 'introduccion-a-la-informatica')
    ).toBe(true);
  });

  it('GET /subjects/programacion-1/sections devuelve las secciones canónicas', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/subjects/programacion-1/sections',
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(5);
    const slugs = body.map((s: { slug: string }) => s.slug);
    expect(slugs).toContain('programa');
    expect(slugs).toContain('trabajos-practicos');
  });

  it('GET /sections/:id/resources devuelve recursos de una sección', async () => {
    const [section] = await db
      .select()
      .from(subjectSections)
      .where(eq(subjectSections.slug, 'programa'))
      .limit(1);

    assert(section, 'La sección programa debe existir');

    const response = await app.inject({
      method: 'GET',
      url: `/sections/${section.id}/resources`,
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(Array.isArray(body)).toBe(true);
  });

  it('SEGURIDAD: GET /practicals/:id oculta código y explicación a usuarios sin acceso', async () => {
    const [tp] = await db.select().from(practicals).limit(1);
    assert(tp, 'El práctico debe existir');

    // Consulta anónima (sin headers de usuario)
    const response = await app.inject({
      method: 'GET',
      url: `/practicals/${tp.id}`,
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.exercises.length).toBeGreaterThan(0);

    const firstExercise = body.exercises[0];
    expect(firstExercise.steps.length).toBeGreaterThan(0);

    // Verificamos que los campos protegidos NO se envían (son null)
    for (const step of firstExercise.steps) {
      expect(step.isLocked).toBe(true);
      expect(step.explanation).toBeNull();
      expect(step.codeSnippet).toBeNull();
    }
  });

  it('SEGURIDAD: GET /practicals/:id ignora header x-user-id falsificado', async () => {
    const [tp] = await db.select().from(practicals).limit(1);
    assert(tp, 'El práctico debe existir');

    const response = await app.inject({
      method: 'GET',
      url: `/practicals/${tp.id}`,
      headers: {
        'x-user-id': donorUserId,
      },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    for (const step of body.exercises[0].steps) {
      expect(step.isLocked).toBe(true);
      expect(step.explanation).toBeNull();
      expect(step.codeSnippet).toBeNull();
    }
  });

  it('AUTORIZACIÓN: GET /practicals/:id muestra código y explicación a un usuario donante con sesión', async () => {
    const [tp] = await db.select().from(practicals).limit(1);
    assert(tp, 'El práctico debe existir');

    const donorToken = signSession({
      id: donorUserId,
      email: 'donor_test@facet.unt.edu.ar',
      name: 'Estudiante Donante',
      role: 'user',
      isDonor: true,
      points: 100,
    });

    const response = await app.inject({
      method: 'GET',
      url: `/practicals/${tp.id}`,
      headers: {
        cookie: `${SESSION_COOKIE_NAME}=${donorToken}`,
      },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    const firstExercise = body.exercises[0];

    for (const step of firstExercise.steps) {
      expect(step.isLocked).toBe(false);
      expect(typeof step.explanation).toBe('string');
      expect(step.explanation.length).toBeGreaterThan(0);
      expect(typeof step.codeSnippet).toBe('string');
      expect(step.codeSnippet.length).toBeGreaterThan(0);
    }
  });

  it('SEGURIDAD: GET /sections/:id/resources bloquea sección premium sin acceso (403) y permite a donante (200)', async () => {
    const [premiumSection] = await db
      .select()
      .from(subjectSections)
      .where(eq(subjectSections.isPremium, true))
      .limit(1);

    assert(premiumSection, 'Debe existir una sección premium');

    const unauthRes = await app.inject({
      method: 'GET',
      url: `/sections/${premiumSection.id}/resources`,
    });
    expect(unauthRes.statusCode).toBe(403);
    expect(unauthRes.json().error.code).toBe('PREMIUM_REQUIRED');

    const donorToken = signSession({
      id: donorUserId,
      email: 'donor_test@facet.unt.edu.ar',
      name: 'Estudiante Donante',
      role: 'user',
      isDonor: true,
      points: 100,
    });

    const donorRes = await app.inject({
      method: 'GET',
      url: `/sections/${premiumSection.id}/resources`,
      headers: {
        cookie: `${SESSION_COOKIE_NAME}=${donorToken}`,
      },
    });
    expect(donorRes.statusCode).toBe(200);
    expect(Array.isArray(donorRes.json())).toBe(true);
  });
});
