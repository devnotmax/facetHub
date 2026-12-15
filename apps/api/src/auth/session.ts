import crypto from 'node:crypto';
import { authUserSchema, type AuthUser } from '@facet/shared';

export const SESSION_COOKIE_NAME = 'facethub_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 días

interface SessionPayload extends AuthUser {
  exp: number;
}

const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET debe estar configurado en producción (mínimo 16 caracteres).');
  }
  return EPHEMERAL_DEV_SECRET;
}

function signHmac(data: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(data).digest('base64url');
}

export function signSession(user: AuthUser, ttlSeconds = SESSION_TTL_SECONDS): string {
  const payload: SessionPayload = {
    ...user,
    exp: Date.now() + ttlSeconds * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signHmac(encodedPayload, getSessionSecret());
  return `${encodedPayload}.${signature}`;
}

export function verifySession(token: string | undefined): AuthUser | null {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSignature] = parts;
  if (!encodedPayload || !providedSignature) return null;

  const expectedSignature = signHmac(encodedPayload, getSessionSecret());
  const providedBuf = Buffer.from(providedSignature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');

  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;

    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }

    const validated = authUserSchema.safeParse({
      id: parsed.id,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
      isDonor: parsed.isDonor,
      points: parsed.points,
    });

    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash.startsWith('scrypt$')) {
    return false;
  }
  const [, salt, storedHex] = storedHash.split('$');
  if (!salt || !storedHex) {
    return false;
  }
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (derived.length !== stored.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, stored);
}

export function verifyAdminCredentials(email: string, password: string): AuthUser | null {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const configuredPlain = process.env.ADMIN_PASSWORD;

  if (!configuredEmail || (!configuredHash && !configuredPlain)) {
    return null;
  }

  if (email.trim().toLowerCase() !== configuredEmail) {
    return null;
  }

  let passwordValid = false;

  if (configuredHash) {
    passwordValid = verifyPassword(password, configuredHash);
  } else if (configuredPlain) {
    const inputDigest = crypto.createHash('sha256').update(password).digest();
    const expectedDigest = crypto.createHash('sha256').update(configuredPlain).digest();
    passwordValid = crypto.timingSafeEqual(inputDigest, expectedDigest);
  }

  if (!passwordValid) {
    return null;
  }

  return {
    id: 'admin-env',
    email: configuredEmail,
    name: process.env.ADMIN_NAME?.trim() || 'Administrador FACET',
    role: 'admin',
    isDonor: true,
    points: 0,
  };
}
