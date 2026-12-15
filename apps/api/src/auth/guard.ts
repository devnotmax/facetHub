import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthUser } from '@facet/shared';
import { SESSION_COOKIE_NAME, verifySession } from './session';

declare module 'fastify' {
  interface FastifyRequest {
    authUser?: AuthUser | null;
  }
}

export function getSessionUser(request: FastifyRequest): AuthUser | null {
  if (request.authUser !== undefined) {
    return request.authUser;
  }
  const token = request.cookies?.[SESSION_COOKIE_NAME];
  const user = verifySession(token);
  request.authUser = user;
  return user;
}

export function hasPremiumAccess(
  user: AuthUser | null,
  premiumThreshold: number
): boolean {
  if (!user) return false;
  return (
    user.role === 'admin' ||
    user.role === 'moderator' ||
    user.isDonor ||
    user.points >= premiumThreshold
  );
}

export async function requireAdmin(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const user = getSessionUser(request);

  if (!user) {
    return reply.status(401).send({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Debés iniciar sesión para acceder a esta sección.',
      },
    });
  }

  if (user.role !== 'admin') {
    return reply.status(403).send({
      error: {
        code: 'FORBIDDEN',
        message: 'No tenés permisos de administrador.',
      },
    });
  }
}
