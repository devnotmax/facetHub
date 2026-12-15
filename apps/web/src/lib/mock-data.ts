/**
 * FacetHub — Mock Data
 * Todos los datos de demo en un solo lugar.
 * En producción, estos tipos van en @facet/shared y los datos
 * vienen de los endpoints de la API.
 */

// ── Tipos ──────────────────────────────────────────────────

export type DemoRole = 'visitor' | 'donor';

export interface Career {
  id: string;
  slug: string;
  name: string;
  description: string;
  subjectCount: number;
  /** Nombre del ícono de lucide-react para representar la carrera */
  icon: 'code' | 'circuit' | 'calculator';
}

export interface Subject {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** Ej: "Módulo 2" */
  module: string;
  /** Ej: "Año 1" */
  year: string;
  topicLabel: string;
  resourceCount: number;
  prerequisites: string[];
  updatedLabel: string;
  sections: SubjectSection[];
}

export type SubjectSectionId =
  | 'programa'
  | 'bibliografia'
  | 'apuntes'
  | 'teoria'
  | 'practicos';

export interface SubjectSection {
  id: SubjectSectionId;
  title: string;
  description: string;
  isPremium: boolean;
  resources: Resource[];
  /** Solo para la sección de prácticos */
  practicalIds?: string[];
}

export type ResourceKind = 'pdf' | 'video' | 'notes' | 'book' | 'program';

export interface Resource {
  id: string;
  title: string;
  author: string;
  kind: ResourceKind;
  views: number;
  isNew: boolean;
  isPremium: boolean;
  /** URL ficticia para la demo */
  url: string;
}

export interface Step {
  id: string;
  order: number;
  title: string;
  explanation: string;
  /** Código acumulado hasta este paso (incluye líneas de pasos anteriores) */
  code: string;
  /** Número de línea desde donde empiezan las líneas NUEVAS de este paso */
  newLinesFrom: number;
  takeaway: string;
}

export interface Exercise {
  id: string;
  number: number;
  title: string;
  prompt: string;
  steps: Step[];
}

export interface Practical {
  id: string;
  unit: string;
  title: string;
  enunciation: string;
  hint: string;
  exercise: Exercise;
}

export interface Collaborator {
  id: string;
  name: string;
  initials: string;
  career: string;
  points: number;
}

// ── Careers ───────────────────────────────────────────────

export const careers: Career[] = [
  {
    id: 'cs',
    slug: 'licenciatura-ciencias-computacion',
    name: 'Licenciatura en Ciencias de la Computación',
    description: 'Teoría computacional, algoritmos, inteligencia artificial y sistemas de software avanzados.',
    subjectCount: 38,
    icon: 'code',
  },
  {
    id: 'ie',
    slug: 'ingenieria-computacion',
    name: 'Ingeniería en Computación',
    description: 'Hardware, sistemas embebidos, arquitectura de computadoras y desarrollo de ingeniería aplicada.',
    subjectCount: 42,
    icon: 'circuit',
  },
  {
    id: 'tp',
    slug: 'tecnicatura-programacion',
    name: 'Tecnicatura en Programación',
    description: 'Programación práctica, desarrollo web y aplicaciones orientadas al mercado laboral.',
    subjectCount: 24,
    icon: 'calculator',
  },
];

// ── Subjects ──────────────────────────────────────────────

export const subjects: Subject[] = [
  {
    id: 'programming-1',
    slug: 'programacion-1',
    title: 'Programación 1',
    description:
      'Introducción a la programación estructurada en C. Tipos de datos, estructuras de control, funciones y arreglos.',
    module: 'Módulo 2',
    year: 'Año 1',
    topicLabel: 'Programación',
    resourceCount: 42,
    prerequisites: [],
    updatedLabel: 'Actualizado esta semana',
    sections: [
      {
        id: 'programa',
        title: 'Programa de la materia',
        description: 'Plan de estudios oficial, objetivos y cronograma de la cátedra.',
        isPremium: false,
        resources: [
          {
            id: 'r1',
            title: 'Programa oficial 2024 — Programación 1',
            author: 'Cátedra Prog. 1',
            kind: 'program',
            views: 1240,
            isNew: false,
            isPremium: false,
            url: '#',
          },
          {
            id: 'r2',
            title: 'Cronograma de cursado y fechas de parciales',
            author: 'Cátedra Prog. 1',
            kind: 'pdf',
            views: 890,
            isNew: true,
            isPremium: false,
            url: '#',
          },
        ],
      },
      {
        id: 'bibliografia',
        title: 'Bibliografía sugerida',
        description: 'Libros y recursos recomendados por la cátedra.',
        isPremium: false,
        resources: [
          {
            id: 'r3',
            title: 'El lenguaje de programación C — Kernighan & Ritchie',
            author: 'Cátedra Prog. 1',
            kind: 'book',
            views: 560,
            isNew: false,
            isPremium: false,
            url: '#',
          },
          {
            id: 'r4',
            title: 'Fundamentos de Programación — Luis Joyanes Aguilar',
            author: 'Cátedra Prog. 1',
            kind: 'book',
            views: 430,
            isNew: false,
            isPremium: false,
            url: '#',
          },
        ],
      },
      {
        id: 'apuntes',
        title: 'Apuntes',
        description: 'Material compartido por estudiantes de la materia.',
        isPremium: false,
        resources: [
          {
            id: 'r5',
            title: 'Resumen completo — Punteros y memoria dinámica',
            author: '@devmartu',
            kind: 'pdf',
            views: 2100,
            isNew: false,
            isPremium: false,
            url: '#',
          },
          {
            id: 'r6',
            title: 'Mapa conceptual — Estructuras de control',
            author: '@caro.unt',
            kind: 'notes',
            views: 980,
            isNew: true,
            isPremium: false,
            url: '#',
          },
          {
            id: 'r7',
            title: 'Ejercicios resueltos — Parcial 2022',
            author: '@lucasfc',
            kind: 'pdf',
            views: 3200,
            isNew: false,
            isPremium: false,
            url: '#',
          },
        ],
      },
      {
        id: 'teoria',
        title: 'Teoría de la cátedra',
        description: 'Clases grabadas y materiales teóricos oficiales.',
        isPremium: false,
        resources: [
          {
            id: 'r8',
            title: 'Clase 3 — Funciones y paso por referencia',
            author: 'Cátedra Prog. 1',
            kind: 'video',
            views: 1780,
            isNew: false,
            isPremium: false,
            url: '#',
          },
        ],
      },
      {
        id: 'practicos',
        title: 'Trabajos Prácticos',
        description: 'Enunciados y resoluciones paso a paso de cada TP. Las resoluciones son exclusivas para donantes o estudiantes con 500+ puntos.',
        isPremium: true,
        resources: [],
        practicalIds: ['tp-1', 'tp-2', 'tp-3'],
      },
    ],
  },
  {
    id: 'analisis-1',
    slug: 'analisis-matematico-1',
    title: 'Análisis Matemático 1',
    description: 'Límites, continuidad, derivadas e integrales de funciones de una variable.',
    module: 'Módulo 1',
    year: 'Año 1',
    topicLabel: 'Matemática',
    resourceCount: 31,
    prerequisites: [],
    updatedLabel: 'Actualizado hace 3 días',
    sections: [],
  },
  {
    id: 'algebra-1',
    slug: 'algebra-1',
    title: 'Álgebra 1',
    description: 'Vectores, matrices, sistemas de ecuaciones lineales y espacios vectoriales.',
    module: 'Módulo 1',
    year: 'Año 1',
    topicLabel: 'Matemática',
    resourceCount: 28,
    prerequisites: [],
    updatedLabel: 'Actualizado hace 1 semana',
    sections: [],
  },
  {
    id: 'intro-prog',
    slug: 'introduccion-programacion',
    title: 'Introducción a la Programación',
    description: 'Lógica de programación, pseudocódigo y primeros pasos en algoritmia.',
    module: 'Módulo 1',
    year: 'Año 1',
    topicLabel: 'Programación',
    resourceCount: 19,
    prerequisites: [],
    updatedLabel: 'Actualizado hace 2 semanas',
    sections: [],
  },
];

export const popularSubjectIds: string[] = [
  'programming-1',
  'analisis-1',
  'algebra-1',
  'intro-prog',
];

// ── Practicals ────────────────────────────────────────────

export const practicals: Practical[] = [
  {
    id: 'tp-1',
    unit: 'TP 1',
    title: 'Introducción a C: entrada/salida básica',
    enunciation:
      'Escribí un programa en C que le pida al usuario dos números enteros, los sume y muestre el resultado por pantalla.',
    hint:
      'Pensá en qué variables necesitás para guardar cada número y el resultado. ¿Cómo le pedís datos al usuario en C?',
    exercise: {
      id: 'ej2',
      number: 2,
      title: 'Sumar dos números enteros',
      prompt:
        'Creá un programa que lea dos enteros desde teclado usando scanf(), los sume y muestre el resultado con printf(). Usá variables bien nombradas.',
      steps: [
        {
          id: 's1',
          order: 1,
          title: 'Incluir la librería y escribir main()',
          explanation:
            'Todo programa en C necesita incluir `stdio.h` para poder usar `printf` y `scanf`. Después definimos la función `main`, que es el punto de entrada: donde el programa arranca a ejecutarse.',
          code: `#include <stdio.h>

int main(void) {

    return 0;
}`,
          newLinesFrom: 1,
          takeaway:
            '`#include <stdio.h>` le dice al compilador que queremos usar las funciones estándar de entrada/salida. `int main(void)` es obligatorio: es donde empieza todo.',
        },
        {
          id: 's2',
          order: 2,
          title: 'Declarar las variables',
          explanation:
            'Necesitamos tres variables enteras: `a` y `b` para los números que va a ingresar el usuario, y `suma` para guardar el resultado. En C siempre hay que declarar el tipo antes de usar una variable.',
          code: `#include <stdio.h>

int main(void) {
    int a;
    int b;
    int suma;

    return 0;
}`,
          newLinesFrom: 4,
          takeaway:
            'Declarar variables con nombres descriptivos hace el código más fácil de leer. `int` indica que son números enteros (sin decimales).',
        },
        {
          id: 's3',
          order: 3,
          title: 'Leer los números con scanf()',
          explanation:
            'Usamos `printf` para mostrarle un mensaje al usuario y `scanf` para leer lo que escribe. El `&` antes de la variable es obligatorio: le pasamos la dirección de memoria donde queremos guardar el valor.',
          code: `#include <stdio.h>

int main(void) {
    int a;
    int b;
    int suma;

    printf("Ingresá el primer número: ");
    scanf("%d", &a);

    printf("Ingresá el segundo número: ");
    scanf("%d", &b);

    return 0;
}`,
          newLinesFrom: 8,
          takeaway:
            '`scanf("%d", &a)` lee un entero y lo guarda en `a`. El `%d` es el especificador de formato para enteros. El `&` da la dirección de la variable.',
        },
        {
          id: 's4',
          order: 4,
          title: 'Calcular y mostrar el resultado',
          explanation:
            'Sumamos los dos valores y los guardamos en `suma`. Después usamos `printf` con `%d` para mostrar el resultado. El `\\n` al final agrega un salto de línea.',
          code: `#include <stdio.h>

int main(void) {
    int a;
    int b;
    int suma;

    printf("Ingresá el primer número: ");
    scanf("%d", &a);

    printf("Ingresá el segundo número: ");
    scanf("%d", &b);

    suma = a + b;
    printf("El resultado es: %d\\n", suma);

    return 0;
}`,
          newLinesFrom: 14,
          takeaway:
            '`suma = a + b` hace la operación aritmética. `printf("... %d\\n", suma)` imprime el valor entero de `suma` en el lugar del `%d`.',
        },
      ],
    },
  },
  {
    id: 'tp-2',
    unit: 'TP 2',
    title: 'Estructuras de control: condicionales',
    enunciation:
      'Escribí un programa que lea un número entero e indique si es positivo, negativo o cero.',
    hint: 'Usá if/else if/else para cubrir los tres casos posibles.',
    exercise: {
      id: 'ej2-tp2',
      number: 1,
      title: 'Positivo, negativo o cero',
      prompt: 'El programa debe leer un entero y clasificarlo correctamente.',
      steps: [],
    },
  },
  {
    id: 'tp-3',
    unit: 'TP 3',
    title: 'Bucles: while y for',
    enunciation:
      'Escribí un programa que calcule la suma de los primeros N números naturales, donde N lo ingresa el usuario.',
    hint: 'Un bucle `for` de 1 a N acumulando en una variable es la solución más directa.',
    exercise: {
      id: 'ej1-tp3',
      number: 1,
      title: 'Suma de los primeros N naturales',
      prompt: 'Usá un bucle para sumar de 1 a N.',
      steps: [],
    },
  },
];

// ── Collaborators ─────────────────────────────────────────

export const collaborators: Collaborator[] = [
  { id: 'c1', name: 'devmartu', initials: 'DM', career: 'Lic. en Cs. de la Computación', points: 1240 },
  { id: 'c2', name: 'caro.unt', initials: 'CU', career: 'Ing. en Computación', points: 980 },
  { id: 'c3', name: 'lucasfc', initials: 'LF', career: 'Tecnicatura en Programación', points: 760 },
  { id: 'c4', name: 'mati.dev', initials: 'MD', career: 'Ing. en Computación', points: 540 },
  { id: 'c5', name: 'sofi_unt', initials: 'SU', career: 'Lic. en Cs. de la Computación', points: 390 },
];

// ── Community stats ───────────────────────────────────────

export const communityStats = {
  newResourcesThisWeek: 24,
  weeklyGrowthPercent: 12,
  sinceYear: 2024,
};
