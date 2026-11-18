import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar .env automáticamente si no está cargado
if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile(path.resolve(__dirname, '../.env'));
  } catch {
    try {
      process.loadEnvFile(path.resolve(process.cwd(), '.env'));
    } catch {
      // Ignorado si ya están provistas en el entorno
    }
  }
}

import { db, eq } from '../apps/api/src/db';
import { files, resources, subjectSections, subjects } from '../apps/api/src/db/schema';
import { defaultStorage } from '../apps/api/src/storage';
import { validateFileBuffer } from '../apps/api/src/storage/validator';

interface CliArgs {
  dir?: string;
  subject?: string;
  section?: string;
  type?: string;
  help?: boolean;
}

function printUsage(): void {
  console.log(`
Uso: pnpm import-files --dir=<carpeta> [opciones]

Opciones:
  --dir, -d       Ruta a la carpeta local con los archivos a importar (obligatorio).
  --subject, -s   Slug de la materia para asociar los recursos (ej: programacion-1).
  --section, -c   Slug de la sección destino (ej: bibliografia, apuntes, teoria).
  --type, -t      Tipo de recurso (theory, summary, practice, exam, notes, code, bibliography, syllabus).
  --help, -h      Muestra esta ayuda.

Ejemplo:
  pnpm import-files --dir=./descargas/libros --subject=programacion-1 --section=bibliografia --type=bibliography
`);
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      dir: { type: 'string', short: 'd' },
      subject: { type: 'string', short: 's' },
      section: { type: 'string', short: 'c' },
      type: { type: 'string', short: 't' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: false,
  }) as { values: CliArgs };

  if (values.help || !values.dir) {
    printUsage();
    process.exit(values.help ? 0 : 1);
  }

  const sourceDir = path.resolve(process.cwd(), values.dir);

  try {
    const stat = await fs.stat(sourceDir);
    if (!stat.isDirectory()) {
      console.error(`❌ La ruta '${sourceDir}' no es un directorio válido.`);
      process.exit(1);
    }
  } catch {
    console.error(`❌ No se puede acceder al directorio '${sourceDir}'.`);
    process.exit(1);
  }

  // Resolver materia y sección si se proveyeron
  let subjectId: string | null = null;
  let sectionId: string | null = null;

  if (values.subject) {
    const [sub] = await db
      .select({ id: subjects.id, name: subjects.name })
      .from(subjects)
      .where(eq(subjects.slug, values.subject))
      .limit(1);

    if (!sub) {
      console.error(`❌ Materia con slug '${values.subject}' no encontrada.`);
      process.exit(1);
    }
    subjectId = sub.id;
    console.log(`📚 Materia destino: ${sub.name} (${sub.id})`);

    if (values.section) {
      const [sec] = await db
        .select({ id: subjectSections.id, name: subjectSections.name })
        .from(subjectSections)
        .where(eq(subjectSections.slug, values.section))
        .limit(1);

      if (!sec) {
        console.error(`❌ Sección con slug '${values.section}' no encontrada.`);
        process.exit(1);
      }
      sectionId = sec.id;
      console.log(`📁 Sección destino: ${sec.name} (${sec.id})`);
    }
  }

  console.log(`\n🔍 Escaneando archivos en: ${sourceDir}`);
  const dirEntries = await fs.readdir(sourceDir, { withFileTypes: true });
  const fileEntries = dirEntries.filter((entry) => entry.isFile());

  if (fileEntries.length === 0) {
    console.log('⚠️ No se encontraron archivos en el directorio especificado.');
    process.exit(0);
  }

  let importedCount = 0;
  let skippedDuplicateCount = 0;
  let rejectedSecurityCount = 0;

  for (const entry of fileEntries) {
    const originalName = entry.name;
    const filePath = path.join(sourceDir, originalName);
    console.log(`\n📄 Procesando: ${originalName}`);

    try {
      const buffer = await fs.readFile(filePath);

      // 1. Validación de seguridad binaria
      const validation = validateFileBuffer(buffer, originalName);
      if (!validation.isValid) {
        console.warn(
          `  ⚠️ RECHAZADO [${validation.code}]: ${validation.reason}`
        );
        rejectedSecurityCount++;
        continue;
      }

      // 2. Cálculo de SHA-256
      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

      // 3. Detección de duplicados en la base de datos
      const [existingFile] = await db
        .select({ id: files.id, storageKey: files.storageKey })
        .from(files)
        .where(eq(files.sha256, sha256))
        .limit(1);

      let targetFileId: string;

      if (existingFile) {
        console.log(
          `  🔁 Ya registrado en BD (SHA-256: ${sha256.slice(0, 10)}...). Evitando duplicar archivo físico.`
        );
        targetFileId = existingFile.id;
        skippedDuplicateCount++;
      } else {
        // Guardar archivo físico de forma segura (UUID, no público)
        const stored = await defaultStorage.save(buffer, originalName);

        // Registrar en tabla `files`
        const [insertedFile] = await db
          .insert(files)
          .values({
            storageKey: stored.storageKey,
            sha256: stored.sha256,
            size: stored.size,
            mimeType: stored.mimeType,
            originalName: stored.originalName,
            scanResult: 'clean',
          })
          .returning();

        if (!insertedFile) {
          throw new Error('No se pudo registrar el archivo en la base de datos.');
        }

        targetFileId = insertedFile.id;
        console.log(`  ✅ Guardado en storage como: ${stored.storageKey}`);
        importedCount++;
      }

      // 4. Si hay materia y sección, asociar como recurso
      if (subjectId && sectionId) {
        const resourceType = values.type ?? 'notes';
        const cleanTitle = path.parse(originalName).name.replace(/[-_]/g, ' ');

        await db.insert(resources).values({
          subjectId,
          sectionId,
          type: resourceType,
          title: cleanTitle,
          fileId: targetFileId,
          status: 'approved',
          isPremium: false,
        });

        console.log(`  🔗 Recurso creado y vinculado: "${cleanTitle}"`);
      }
    } catch (err) {
      console.error(`  ❌ Error procesando '${originalName}':`, err);
      rejectedSecurityCount++;
    }
  }

  console.log('\n=======================================');
  console.log('📊 Resumen de Importación de Archivos');
  console.log('=======================================');
  console.log(`Total analizados:       ${fileEntries.length}`);
  console.log(`✅ Importados con éxito: ${importedCount}`);
  console.log(`🔁 Omitidos duplicados:  ${skippedDuplicateCount}`);
  console.log(`⚠️ Rechazados seguridad: ${rejectedSecurityCount}`);
  console.log('=======================================\n');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Error fatal en importación:', err);
  process.exit(1);
});
