import type { View } from '@/types/navigation';

export function parseViewFromLocation(
  pathname = window.location.pathname,
  search = window.location.search,
): View {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/admin') {
    return { name: 'admin' };
  }

  if (cleanPath === '/materias') {
    const params = new URLSearchParams(search);
    const careerId = params.get('carrera') || undefined;
    const query = params.get('q') || undefined;
    return { name: 'subjects', careerId, query };
  }

  const practicalMatch = cleanPath.match(/^\/materias\/([^/]+)\/practicos\/([^/]+)$/);
  if (practicalMatch?.[1] && practicalMatch[2]) {
    return {
      name: 'practical',
      subjectId: decodeURIComponent(practicalMatch[1]),
      practicalId: decodeURIComponent(practicalMatch[2]),
    };
  }

  const subjectMatch = cleanPath.match(/^\/materias\/([^/]+)$/);
  if (subjectMatch?.[1]) {
    return {
      name: 'subject',
      subjectId: decodeURIComponent(subjectMatch[1]),
    };
  }

  return { name: 'home' };
}

export function viewToUrl(view: View): string {
  switch (view.name) {
    case 'home':
      return '/';
    case 'admin':
      return '/admin';
    case 'subjects': {
      const params = new URLSearchParams();
      if (view.careerId) params.set('carrera', view.careerId);
      if (view.query) params.set('q', view.query);
      const qs = params.toString();
      return qs ? `/materias?${qs}` : '/materias';
    }
    case 'subject':
      return `/materias/${encodeURIComponent(view.subjectId)}`;
    case 'practical':
      return `/materias/${encodeURIComponent(view.subjectId)}/practicos/${encodeURIComponent(view.practicalId)}`;
  }
}
