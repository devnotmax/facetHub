import type { Career, Resource, Subject, SubjectSection } from '@facet/shared';
import { apiFetch } from './api';

export async function getCareers(): Promise<Career[]> {
  return apiFetch<Career[]>('/careers');
}

export async function getSubjects(params?: {
  careerId?: string;
  careerSlug?: string;
  q?: string;
}): Promise<Subject[]> {
  const search = new URLSearchParams();
  if (params?.careerId) search.set('careerId', params.careerId);
  if (params?.careerSlug) search.set('careerSlug', params.careerSlug);
  if (params?.q) search.set('q', params.q);

  const query = search.toString();
  return apiFetch<Subject[]>(`/subjects${query ? `?${query}` : ''}`);
}

export async function getSubjectBySlug(slug: string): Promise<Subject> {
  return apiFetch<Subject>(`/subjects/${encodeURIComponent(slug)}`);
}

export async function getSubjectSections(slug: string): Promise<SubjectSection[]> {
  return apiFetch<SubjectSection[]>(`/subjects/${encodeURIComponent(slug)}/sections`);
}

export async function getSectionResources(sectionId: string): Promise<Resource[]> {
  return apiFetch<Resource[]>(`/sections/${encodeURIComponent(sectionId)}/resources`);
}
