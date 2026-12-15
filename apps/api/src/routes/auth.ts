import { eq } from 'drizzle-orm';
import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import {
  loginRequestSchema,
  registerRequestSchema,
  type AuthUser,
  type UserRole,
} from '@facet/shared';
import { getSessionUser } from '../auth/guard';
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  signSession,
  verifyAdminCredentials,
  verifyPassword,
} from '../auth/session';
import { db } from '../db';
import { users } from '../db/schema';

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutos
const MAX_LOGIN_ATTEMPTS = 10;
const MAX_TRACKED_IPS = 10_000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

function setSessionCookie(reply: FastifyReply, user: AuthUser): void {
  const token = signSession(user);
  const isProd = process.env.NODE_ENV === 'production';

  reply.setCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

function formatValidationErrors(
  issues: { path: (string | number)[]; message: string }[]
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}

export const authRoutes: FastifyPluginAsync = async (app) => {
  const attemptsByIp = new Map<string, RateLimitEntry>();

  function isRateLimited(ip: string): boolean {
    const now = Date.now();
    if (attemptsByIp.size >= MAX_TRACKED_IPS) {
      for (const [key, value] of attemptsByIp) {
        if (value.resetAt <= now) {
          attemptsByIp.delete(key);
        }
      }
      if (attemptsByIp.size >= MAX_TRACKED_IPS) {
        attemptsByIp.clear();
      }
    }

    const entry = attemptsByIp.get(ip);
    if (!entry || entry.resetAt <= now) {
      attemptsByIp.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
      return false;
    }
    entry.count += 1;
    return entry.count > MAX_LOGIN_ATTEMPTS;
  }

  // POST /auth/register
  app.post('/auth/register', async (request, reply) => {
    const clientIp = request.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return reply.status(429).send({
        error: {
          code: 'TOO_MANY_REQUESTS',
          message: 'Demasiados intentos. Probá de nuevo en unos minutos.',
        },
      });
    }

    const parsed = registerRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos de registro inválidos.',
          fieldErrors: formatValidationErrors(parsed.error.issues),
        },
      });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (adminEmail && normalizedEmail === adminEmail) {
      return reply.status(409).send({
        error: {
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'Ya existe una cuenta registrada con ese correo.',
          fieldErrors: { email: 'Ya existe una cuenta registrada con ese correo.' },
        },
      });
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing) {
      return reply.status(409).send({
        error: {
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'Ya existe una cuenta registrada con ese correo.',
          fieldErrors: { email: 'Ya existe una cuenta registrada con ese correo.' },
        },
      });
    }

    const passwordHash = hashPassword(parsed.data.password);

    const [created] = await db
      .insert(users)
      .values({
        email: normalizedEmail,
        passwordHash,
        name: parsed.data.name.trim(),
        lastName: parsed.data.lastName?.trim() || null,
        role: 'user',
        points: 0,
        isDonor: false,
      })
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        isDonor: users.isDonor,
        points: users.points,
      });

    if (!created) {
      return reply.status(500).send({
        error: {
          code: 'REGISTRATION_FAILED',
          message: 'No se pudo completar el registro.',
        },
      });
    }

    const user: AuthUser = {
      id: created.id,
      email: created.email,
      name: created.name,
      role: created.role as UserRole,
      isDonor: created.isDonor,
      points: created.points,
    };

    attemptsByIp.delete(clientIp);
    setSessionCookie(reply, user);

    return reply.status(201).send({ user });
  });

  // POST /auth/login
  app.post('/auth/login', async (request, reply) => {
    const clientIp = request.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return reply.status(429).send({
        error: {
          code: 'TOO_MANY_REQUESTS',
          message: 'Demasiados intentos de inicio de sesión. Probá de nuevo en unos minutos.',
        },
      });
    }

    const parsed = loginRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos de inicio de sesión inválidos.',
          fieldErrors: formatValidationErrors(parsed.error.issues),
        },
      });
    }

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    let user = verifyAdminCredentials(parsed.data.email, parsed.data.password);

    if (!user && !(adminEmail && normalizedEmail === adminEmail)) {
      const [dbUser] = await db
        .select({
          id: users.id,
          email: users.email,
          name: users.name,
          role: users.role,
          isDonor: users.isDonor,
          points: users.points,
          passwordHash: users.passwordHash,
        })
        .from(users)
        .where(eq(users.email, normalizedEmail))
        .limit(1);

      if (dbUser?.passwordHash && verifyPassword(parsed.data.password, dbUser.passwordHash)) {
        user = {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role as UserRole,
          isDonor: dbUser.isDonor,
          points: dbUser.points,
        };
      }
    }

    if (!user) {
      return reply.status(401).send({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email o contraseña incorrectos.',
        },
      });
    }

    attemptsByIp.delete(clientIp);
    setSessionCookie(reply, user);

    return { user };
  });

  // POST /auth/logout
  app.post('/auth/logout', async (_request, reply) => {
    const isProd = process.env.NODE_ENV === 'production';
    reply.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
    });
    return { ok: true };
  });

  // GET /auth/me
  app.get('/auth/me', async (request, reply) => {
    const user = getSessionUser(request);
    if (!user) {
      return reply.status(401).send({
        error: {
          code: 'UNAUTHORIZED',
          message: 'No hay una sesión activa.',
        },
      });
    }
    return { user };
  });
};
