import type {
  Career,
  CreateCareerInput,
  CreateSubjectInput,
  Subject,
  UpdateCareerInput,
  UpdateSubjectInput,
} from '@facet/shared';
import { apiFetch } from './api';
import { invalidateCachePrefix } from './cache';

export interface AdminSubject extends Subject {
  careerIds: string[];
}

export async function createCareer(input: CreateCareerInput): Promise<Career> {
  const result = await apiFetch<Career>('/admin/careers', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  invalidateCachePrefix('catalog:');
  invalidateCachePrefix('admin:');
  return result;
}

export async function updateCareer(id: string, input: UpdateCareerInput): Promise<Career> {
  const result = await apiFetch<Career>(`/admin/careers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  invalidateCachePrefix('catalog:');
  invalidateCachePrefix('admin:');
  return result;
}

export async function deleteCareer(id: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(`/admin/careers/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  invalidateCachePrefix('catalog:');
  invalidateCachePrefix('admin:');
}

export async function getAdminSubjects(): Promise<AdminSubject[]> {
  return apiFetch<AdminSubject[]>('/admin/subjects');
}

export async function createSubject(input: CreateSubjectInput): Promise<AdminSubject> {
  const result = await apiFetch<AdminSubject>('/admin/subjects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  invalidateCachePrefix('catalog:');
  invalidateCachePrefix('admin:');
  return result;
}

export async function updateSubject(id: string, input: UpdateSubjectInput): Promise<AdminSubject> {
  const result = await apiFetch<AdminSubject>(`/admin/subjects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  invalidateCachePrefix('catalog:');
  invalidateCachePrefix('admin:');
  return result;
}

export async function deleteSubject(id: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(`/admin/subjects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  invalidateCachePrefix('catalog:');
  invalidateCachePrefix('admin:');
}
