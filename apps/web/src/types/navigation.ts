export type View =
  | { name: 'home' }
  | { name: 'subjects'; careerId?: string; query?: string }
  | { name: 'subject'; subjectId: string }
  | { name: 'practical'; practicalId: string; subjectId: string }
  | { name: 'admin' };
