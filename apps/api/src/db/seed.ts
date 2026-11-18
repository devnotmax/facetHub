import { db } from './index';
import {
  careers,
  exerciseSteps,
  practicalExercises,
  practicals,
  resources,
  subjectCareers,
  subjectPrerequisites,
  subjectSections,
  subjects,
} from './schema';

function assertDefined<T>(val: T | undefined, name: string): asserts val is T {
  if (val === undefined) {
    throw new Error(`Error en el seed: '${name}' no fue creado correctamente.`);
  }
}

async function seed() {
  console.log('🌱 Iniciando seed de datos...');

  // 1. Limpieza de tablas dependientes en orden
  await db.delete(exerciseSteps);
  await db.delete(practicalExercises);
  await db.delete(practicals);
  await db.delete(resources);
  await db.delete(subjectSections);
  await db.delete(subjectPrerequisites);
  await db.delete(subjectCareers);
  await db.delete(subjects);
  await db.delete(careers);

  console.log('🧹 Base de datos limpia para seed fresco');

  // 2. Carrera
  const [career] = await db
    .insert(careers)
    .values({
      name: 'Tecnicatura Universitaria en Programación',
      slug: 'programacion',
      description: 'Carrera corta enfocada en desarrollo de software, algoritmos y sistemas.',
      durationYears: 2,
    })
    .returning();
  assertDefined(career, 'career');

  console.log(`✅ Carrera creada: ${career.name} (${career.id})`);

  // 3. Materias: Introducción a la Informática (correlativa) y Programación 1
  const [introMateria] = await db
    .insert(subjects)
    .values({
      name: 'Introducción a la Informática',
      slug: 'introduccion-a-la-informatica',
      description: 'Conceptos fundamentales de arquitectura de computadoras, sistemas y lógica.',
      coverImageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80',
      year: 1,
      module: 1,
      careerId: career.id,
      resourceCount: 0,
    })
    .returning();
  assertDefined(introMateria, 'introMateria');

  const [prog1] = await db
    .insert(subjects)
    .values({
      name: 'Programación 1',
      slug: 'programacion-1',
      description: 'Fundamentos de programación estructurada, punteros, arreglos y memoria dinámica en lenguaje C.',
      coverImageUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&auto=format&fit=crop&q=80',
      year: 1,
      module: 2,
      careerId: career.id,
      resourceCount: 3,
    })
    .returning();
  assertDefined(prog1, 'prog1');

  console.log(`✅ Materias creadas: ${introMateria.name} y ${prog1.name}`);

  // 4. Relación N:M materias <-> carreras
  await db.insert(subjectCareers).values([
    { subjectId: introMateria.id, careerId: career.id },
    { subjectId: prog1.id, careerId: career.id },
  ]);

  // 5. Correlatividad: Introducción a la Informática es previa de Programación 1
  await db.insert(subjectPrerequisites).values({
    subjectId: prog1.id,
    prerequisiteId: introMateria.id,
  });

  console.log('✅ Correlativa registrada: Introducción previa a Programación 1');

  // 6. Secciones canónicas de Programación 1
  const [secPrograma, secBiblio, secApuntes, secTeoria, secTps] = await db
    .insert(subjectSections)
    .values([
      {
        subjectId: prog1.id,
        name: 'Programa de la materia',
        slug: 'programa',
        order: 1,
        isPremium: false,
      },
      {
        subjectId: prog1.id,
        name: 'Bibliografía sugerida',
        slug: 'bibliografia',
        order: 2,
        isPremium: false,
      },
      {
        subjectId: prog1.id,
        name: 'Apuntes de cátedra',
        slug: 'apuntes',
        order: 3,
        isPremium: false,
      },
      {
        subjectId: prog1.id,
        name: 'Teoría de la cátedra',
        slug: 'teoria',
        order: 4,
        isPremium: false,
      },
      {
        subjectId: prog1.id,
        name: 'Trabajos Prácticos',
        slug: 'trabajos-practicos',
        order: 5,
        isPremium: true,
      },
    ])
    .returning();

  assertDefined(secPrograma, 'secPrograma');
  assertDefined(secBiblio, 'secBiblio');
  assertDefined(secApuntes, 'secApuntes');
  assertDefined(secTeoria, 'secTeoria');
  assertDefined(secTps, 'secTps');

  console.log('✅ Secciones canónicas creadas para Programación 1');

  // 7. Recursos de ejemplo
  await db.insert(resources).values([
    {
      subjectId: prog1.id,
      sectionId: secPrograma.id,
      type: 'syllabus',
      title: 'Programa Oficial 2026 - Programación 1',
      description: 'Contenidos mínimos, régimen de cursada y fechas de parciales.',
      externalUrl: 'https://example.com/programa-prog1.pdf',
      status: 'approved',
      views: 42,
      isPremium: false,
    },
    {
      subjectId: prog1.id,
      sectionId: secBiblio.id,
      type: 'bibliography',
      title: 'El Lenguaje de Programación C (Brian W. Kernighan & Dennis M. Ritchie)',
      description: 'Libro canónico y fundamental para el aprendizaje del estándar ANSI C.',
      externalUrl: 'https://example.com/libro-c-kr.pdf',
      status: 'approved',
      views: 128,
      isPremium: false,
    },
    {
      subjectId: prog1.id,
      sectionId: secApuntes.id,
      type: 'notes',
      title: 'Guía práctica: Punteros y Aritmética de Punteros',
      description: 'Explicación detallada con diagramas de memoria sobre operadores * y &.',
      externalUrl: 'https://example.com/guia-punteros.pdf',
      status: 'approved',
      views: 75,
      isPremium: false,
    },
  ]);

  // 8. Trabajo Práctico 1
  const [tp1] = await db
    .insert(practicals)
    .values({
      subjectId: prog1.id,
      number: 1,
      title: 'TP 1 — Sintaxis Básica, Entrada/Salida y Tipos de Datos',
      githubRepoUrl: 'https://github.com/facet-recursos/programacion-1-tp1',
    })
    .returning();
  assertDefined(tp1, 'tp1');

  // 9. Ejercicio 1 de TP 1
  const [ej1] = await db
    .insert(practicalExercises)
    .values({
      practicalId: tp1.id,
      number: 1,
      title: 'Suma y multiplicación de dos números enteros',
      description: 'Escribir un programa en C que solicite al usuario dos números enteros por consola e imprima en pantalla el resultado de su suma y su producto.',
    })
    .returning();
  assertDefined(ej1, 'ej1');

  // Pasos de resolución guiada del Ejercicio 1
  await db.insert(exerciseSteps).values([
    {
      exerciseId: ej1.id,
      order: 1,
      title: 'Paso 1: Inclusión de librerías y esqueleto principal',
      explanation: 'Todo programa en C que utilice funciones de entrada/salida como `printf` o `scanf` debe incluir el encabezado `<stdio.h>`. Luego definimos el punto de entrada `main()`.',
      codeSnippet: `#include <stdio.h>

int main(void) {
    // Aquí declararemos las variables
    return 0;
}`,
      language: 'c',
    },
    {
      exerciseId: ej1.id,
      order: 2,
      title: 'Paso 2: Declaración y lectura con scanf',
      explanation: 'Declaramos las variables `num1` y `num2` de tipo `int`. Utilizamos `scanf` con el especificador de formato `%d` y el operador de dirección `&` para almacenar la entrada del teclado en la dirección de memoria de cada variable.',
      codeSnippet: `#include <stdio.h>

int main(void) {
    int num1, num2;

    printf("Ingresá el primer número: ");
    scanf("%d", &num1);

    printf("Ingresá el segundo número: ");
    scanf("%d", &num2);

    return 0;
}`,
      language: 'c',
    },
    {
      exerciseId: ej1.id,
      order: 3,
      title: 'Paso 3: Operaciones aritméticas y salida formateada',
      explanation: 'Calculamos la suma (`num1 + num2`) y el producto (`num1 * num2`) y mostramos los resultados en la salida estándar con un salto de línea `\\n`.',
      codeSnippet: `#include <stdio.h>

int main(void) {
    int num1, num2;

    printf("Ingresá el primer número: ");
    scanf("%d", &num1);

    printf("Ingresá el segundo número: ");
    scanf("%d", &num2);

    printf("Resultado de la suma: %d\\n", num1 + num2);
    printf("Resultado del producto: %d\\n", num1 * num2);

    return 0;
}`,
      language: 'c',
    },
  ]);

  // 10. Ejercicio 2 de TP 1
  const [ej2] = await db
    .insert(practicalExercises)
    .values({
      practicalId: tp1.id,
      number: 2,
      title: 'Estructuras condicionales: Determinar el mayor de dos números',
      description: 'Escribir un programa que pida dos enteros e indique cuál de ellos es el mayor, o si ambos números son iguales.',
    })
    .returning();
  assertDefined(ej2, 'ej2');

  await db.insert(exerciseSteps).values([
    {
      exerciseId: ej2.id,
      order: 1,
      title: 'Paso 1: Lectura de las dos variables',
      explanation: 'Comenzamos solicitando los dos valores enteros que compararemos.',
      codeSnippet: `#include <stdio.h>

int main(void) {
    int a, b;
    printf("Ingresá el valor A: ");
    scanf("%d", &a);
    printf("Ingresá el valor B: ");
    scanf("%d", &b);

    return 0;
}`,
      language: 'c',
    },
    {
      exerciseId: ej2.id,
      order: 2,
      title: 'Paso 2: Condición simple if-else',
      explanation: 'Evaluamos si `a > b` con un bloque condicional `if`. Si es verdadero, sabemos que A es el mayor.',
      codeSnippet: `#include <stdio.h>

int main(void) {
    int a, b;
    printf("Ingresá el valor A: ");
    scanf("%d", &a);
    printf("Ingresá el valor B: ");
    scanf("%d", &b);

    if (a > b) {
        printf("El número mayor es A: %d\\n", a);
    } else if (b > a) {
        printf("El número mayor es B: %d\\n", b);
    } else {
        printf("Ambos números son iguales (%d)\\n", a);
    }

    return 0;
}`,
      language: 'c',
    },
    {
      exerciseId: ej2.id,
      order: 3,
      title: 'Paso 3: Validación defensiva y formato final',
      explanation: 'Organizamos el código final agregando mensajes claros para el usuario y comprobando el retorno exitoso con `return 0;`.',
      codeSnippet: `#include <stdio.h>

int main(void) {
    int a, b;

    printf("=== Comparador de números ===\\n");
    printf("Ingresá el primer valor: ");
    if (scanf("%d", &a) != 1) {
        printf("Error: entrada no válida.\\n");
        return 1;
    }

    printf("Ingresá el segundo valor: ");
    if (scanf("%d", &b) != 1) {
        printf("Error: entrada no válida.\\n");
        return 1;
    }

    if (a > b) {
        printf("El número mayor es %d\\n", a);
    } else if (b > a) {
        printf("El número mayor es %d\\n", b);
    } else {
        printf("Ambos números son iguales: %d\\n", a);
    }

    return 0;
}`,
      language: 'c',
    },
  ]);

  console.log('🎉 Seed completado exitosamente con Programación 1, Secciones y TP 1 interactivo!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Error en el seed:', err);
  process.exit(1);
});
