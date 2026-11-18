import { describe, expect, it } from 'vitest';
import {
  careerSchema,
  exerciseStepSchema,
  healthCheckResponseSchema,
  subjectSchema,
} from './index';

describe('healthCheckResponseSchema', () => {
  it('validates a correct health check payload', () => {
    const payload = {
      status: 'ok',
      uptime: 12.34,
      timestamp: new Date().toISOString(),
    };

    const parsed = healthCheckResponseSchema.safeParse(payload);
    expect(parsed.success).toBe(true);
  });

  it('rejects an invalid status or negative uptime', () => {
    const payload = {
      status: 'error',
      uptime: -5,
      timestamp: 'invalid-date',
    };

    const parsed = healthCheckResponseSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
  });
});

describe('Catalog and Security schemas', () => {
  it('validates career schema', () => {
    const career = {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      name: 'Programación',
      slug: 'programacion',
      durationYears: 2,
    };
    expect(careerSchema.safeParse(career).success).toBe(true);
  });

  it('validates subject schema with prerequisites', () => {
    const subject = {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
      name: 'Programación 1',
      slug: 'programacion-1',
      year: 1,
      module: 2,
      resourceCount: 5,
      prerequisites: [
        {
          id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
          name: 'Introducción a la Informática',
          slug: 'introduccion-a-la-informatica',
        },
      ],
    };
    expect(subjectSchema.safeParse(subject).success).toBe(true);
  });

  it('validates locked exercise step with null content for security', () => {
    const lockedStep = {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
      exerciseId: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
      order: 1,
      title: 'Paso 1: Bloqueado',
      isLocked: true,
      explanation: null,
      codeSnippet: null,
      language: 'c',
    };
    expect(exerciseStepSchema.safeParse(lockedStep).success).toBe(true);
  });
});
