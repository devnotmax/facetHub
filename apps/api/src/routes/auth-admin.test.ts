import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app';
import { hasPremiumAccess } from '../auth/guard';
import { hashPassword, signSession, verifyPassword, verifySession } from '../auth/session';

describe('Auth & Admin Guard', () => {
  let app: FastifyInstance;
  const originalEnv = { ...process.env };

  beforeAll(async () => {
    process.env.ADMIN_EMAIL = 'test-admin@facet.unt.edu.ar';
    process.env.ADMIN_NAME = 'Test Admin';
    process.env.ADMIN_PASSWORD_HASH = hashPassword('SecretPass123!');
    process.env.SESSION_SECRET = 'test-session-secret-at-least-32-chars-long';

    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    process.env = originalEnv;
  });

  it('POST /auth/login rechaza credenciales incorrectas con 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'test-admin@facet.unt.edu.ar',
        password: 'wrong-password',
      },
    });

    expect(res.statusCode).toBe(401);
    expect(res.json().error.code).toBe('INVALID_CREDENTIALS');
  });

  it('POST /auth/login autentica al admin y setea cookie httpOnly', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'test-admin@facet.unt.edu.ar',
        password: 'SecretPass123!',
      },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.user.email).toBe('test-admin@facet.unt.edu.ar');
    expect(body.user.role).toBe('admin');

    const setCookie = res.headers['set-cookie'];
    expect(setCookie).toBeDefined();
    const cookieStr = Array.isArray(setCookie) ? setCookie.join(';') : String(setCookie);
    expect(cookieStr).toContain('facethub_session=');
    expect(cookieStr).toContain('HttpOnly');
  });

  it('GET /auth/me devuelve 401 sin sesión y 200 con cookie válida', async () => {
    const unauth = await app.inject({ method: 'GET', url: '/auth/me' });
    expect(unauth.statusCode).toBe(401);

    const loginRes = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'test-admin@facet.unt.edu.ar',
        password: 'SecretPass123!',
      },
    });

    const cookieHeader = loginRes.cookies
      .map((c) => `${c.name}=${c.value}`)
      .join('; ');

    const meRes = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { cookie: cookieHeader },
    });

    expect(meRes.statusCode).toBe(200);
    expect(meRes.json().user.role).toBe('admin');
  });

  it('Rutas /admin/* devuelven 401 sin sesión y 403 si el rol no es admin', async () => {
    const unauth = await app.inject({
      method: 'POST',
      url: '/admin/careers',
      payload: { name: 'Ingeniería Civil', durationYears: 5 },
    });
    expect(unauth.statusCode).toBe(401);

    const userToken = signSession({
      id: 'user-1',
      email: 'student@facet.unt.edu.ar',
      name: 'Estudiante',
      role: 'user',
      isDonor: false,
      points: 0,
    });

    const forbidden = await app.inject({
      method: 'POST',
      url: '/admin/careers',
      headers: { cookie: `facethub_session=${userToken}` },
      payload: { name: 'Ingeniería Civil', durationYears: 5 },
    });
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.json().error.code).toBe('FORBIDDEN');
  });

  it('POST /auth/logout limpia la cookie de sesión', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/logout',
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().ok).toBe(true);
    const cookieStr = String(res.headers['set-cookie']);
    expect(cookieStr).toContain('facethub_session=;');
  });

  it('Incluye cabeceras básicas de seguridad en las respuestas', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  it('Rechaza IDs con formato inválido (no UUID) con 400 VALIDATION_ERROR', async () => {
    const sectionRes = await app.inject({
      method: 'GET',
      url: '/sections/not-a-uuid/resources',
    });
    expect(sectionRes.statusCode).toBe(400);
    expect(sectionRes.json().error.code).toBe('VALIDATION_ERROR');

    const practicalRes = await app.inject({
      method: 'GET',
      url: '/practicals/not-a-uuid',
    });
    expect(practicalRes.statusCode).toBe(400);
    expect(practicalRes.json().error.code).toBe('VALIDATION_ERROR');

    const subjectsRes = await app.inject({
      method: 'GET',
      url: '/subjects?careerId=not-a-uuid',
    });
    expect(subjectsRes.statusCode).toBe(400);
    expect(subjectsRes.json().error.code).toBe('VALIDATION_ERROR');
  });

  it('verifySession rechaza tokens manipulados y hasPremiumAccess valida roles/donantes/puntos', () => {
    const validToken = signSession({
      id: 'u-1',
      email: 'student@facet.unt.edu.ar',
      name: 'Estudiante',
      role: 'user',
      isDonor: false,
      points: 100,
    });

    expect(verifySession(validToken)?.email).toBe('student@facet.unt.edu.ar');
    expect(verifySession(`${validToken}tampered`)).toBeNull();

    expect(hasPremiumAccess(null, 500)).toBe(false);
    expect(
      hasPremiumAccess(
        { id: '1', email: 'a@b.com', name: 'A', role: 'user', isDonor: false, points: 499 },
        500
      )
    ).toBe(false);
    expect(
      hasPremiumAccess(
        { id: '1', email: 'a@b.com', name: 'A', role: 'user', isDonor: false, points: 500 },
        500
      )
    ).toBe(true);
    expect(
      hasPremiumAccess(
        { id: '1', email: 'a@b.com', name: 'A', role: 'user', isDonor: true, points: 0 },
        500
      )
    ).toBe(true);
    expect(
      hasPremiumAccess(
        { id: '1', email: 'a@b.com', name: 'A', role: 'admin', isDonor: false, points: 0 },
        500
      )
    ).toBe(true);
  });

  it('POST /auth/register valida campos con Zod y devuelve fieldErrors', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        name: 'A',
        email: 'email-invalido',
        password: '123',
      },
    });

    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.fieldErrors.name).toBeDefined();
    expect(body.error.fieldErrors.email).toBeDefined();
    expect(body.error.fieldErrors.password).toBeDefined();
  });

  it('hashPassword y verifyPassword verifican contraseñas con scrypt', () => {
    const hash = hashPassword('MiClaveSegura123');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(verifyPassword('MiClaveSegura123', hash)).toBe(true);
    expect(verifyPassword('OtraClave', hash)).toBe(false);
    expect(verifyPassword('MiClaveSegura123', 'formato-invalido')).toBe(false);
  });
});
