import type { AuthUser, LoginRequest, RegisterRequest } from '@facet/shared';
import { ApiError, apiFetch } from './api';

export async function login(input: LoginRequest): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function register(input: RegisterRequest): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function logout(): Promise<void> {
  await apiFetch<{ ok: boolean }>('/auth/logout', {
    method: 'POST',
  });
}

export async function getMe(): Promise<AuthUser | null> {
  try {
    const data = await apiFetch<{ user: AuthUser }>('/auth/me');
    return data.user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return null;
    }
    throw err;
  }
}
