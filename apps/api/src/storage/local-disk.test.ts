import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LocalDiskStorage } from './local-disk';

describe('LocalDiskStorage Provider', () => {
  const testBaseDir = path.resolve('/tmp/facet-storage-test-' + Date.now());
  let storage: LocalDiskStorage;

  beforeAll(async () => {
    storage = new LocalDiskStorage({ baseDirectory: testBaseDir });
  });

  afterAll(async () => {
    try {
      await fs.rm(testBaseDir, { recursive: true, force: true });
    } catch {
      // Ignorar errores en limpieza de tmp
    }
  });

  it('guarda un archivo PDF válido con UUID y calcula su SHA-256', async () => {
    const content = Buffer.from('%PDF-1.4\nContenido de prueba para el almacenamiento');
    const expectedSha256 = crypto.createHash('sha256').update(content).digest('hex');

    const result = await storage.save(content, 'apunte_catedra.pdf');

    expect(result.storageKey).toMatch(/^[0-9a-f-]{36}\.pdf$/);
    expect(result.sha256).toBe(expectedSha256);
    expect(result.size).toBe(content.length);
    expect(result.mimeType).toBe('application/pdf');
    expect(result.originalName).toBe('apunte_catedra.pdf');

    // Comprobar que existe físicamente
    const exists = await storage.exists(result.storageKey);
    expect(exists).toBe(true);

    // Comprobar que recupera el mismo buffer
    const retrieved = await storage.get(result.storageKey);
    expect(retrieved.equals(content)).toBe(true);
  });

  it('rechaza el almacenamiento de ejecutables o archivos inseguros', async () => {
    const maliciousExe = Buffer.from([0x4d, 0x5a, 0x90, 0x00]); // "MZ"
    await expect(storage.save(maliciousExe, 'malware.pdf')).rejects.toThrow(
      /Archivo rechazado por seguridad/
    );
  });

  it('bloquea intentos de Path Traversal al resolver rutas', () => {
    // Si intentan pasar ../../etc/passwd como storageKey
    const resolved = storage.getAbsolutePath('../../etc/passwd');
    // path.basename convierte ../../etc/passwd a 'passwd' dentro de testBaseDir
    expect(resolved.startsWith(testBaseDir)).toBe(true);
    expect(resolved).toBe(path.join(testBaseDir, 'passwd'));
  });

  it('elimina un archivo existente', async () => {
    const content = Buffer.from('%PDF-1.4\nArchivo para borrar');
    const saved = await storage.save(content, 'borrar.pdf');

    expect(await storage.exists(saved.storageKey)).toBe(true);
    await storage.delete(saved.storageKey);
    expect(await storage.exists(saved.storageKey)).toBe(false);
  });
});
