import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { StorageProvider, StoredFileResult } from './provider';
import { validateFileBuffer } from './validator';

export interface LocalDiskStorageOptions {
  baseDirectory?: string;
  maxSizeBytes?: number;
}

export class LocalDiskStorage implements StorageProvider {
  private readonly baseDir: string;
  private readonly maxSizeBytes?: number;

  constructor(options: LocalDiskStorageOptions = {}) {
    this.baseDir = path.resolve(
      options.baseDirectory ??
        process.env.STORAGE_LOCAL_PATH ??
        path.resolve(process.cwd(), 'storage/uploads')
    );
    this.maxSizeBytes = options.maxSizeBytes;
  }

  /**
   * Sanitiza y resuelve la ruta física en disco garantizando que no escape del directorio base.
   */
  public getAbsolutePath(storageKey: string): string {
    const sanitizedKey = path.basename(storageKey);
    const resolvedPath = path.resolve(this.baseDir, sanitizedKey);

    if (!resolvedPath.startsWith(this.baseDir)) {
      throw new Error('Violación de seguridad: Intento de Path Traversal detectado.');
    }

    return resolvedPath;
  }

  /**
   * Asegura que el directorio de almacenamiento exista.
   */
  private async ensureBaseDir(): Promise<void> {
    await fs.mkdir(this.baseDir, { recursive: true });
  }

  /**
   * Guarda el archivo en disco tras validar su contenido binario real.
   */
  public async save(
    buffer: Buffer,
    originalName: string,
    _mimeTypeHint?: string
  ): Promise<StoredFileResult> {
    // 1. Validación de seguridad binaria
    const validation = validateFileBuffer(buffer, originalName, this.maxSizeBytes);
    if (!validation.isValid) {
      throw new Error(`Archivo rechazado por seguridad [${validation.code}]: ${validation.reason}`);
    }

    // 2. Cálculo de SHA-256 del contenido
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    // 3. Generación de clave única con UUID
    const fileUuid = crypto.randomUUID();
    const storageKey = `${fileUuid}${validation.detectedExtension}`;

    await this.ensureBaseDir();
    const targetPath = this.getAbsolutePath(storageKey);

    // 4. Escritura en disco seguro (con permisos 0640: lectura/escritura dueño, lectura grupo, sin permisos de ejecución)
    await fs.writeFile(targetPath, buffer, { mode: 0o640 });

    return {
      storageKey,
      sha256,
      size: buffer.length,
      mimeType: validation.mimeType,
      originalName: path.basename(originalName),
    };
  }

  /**
   * Recupera el contenido en Buffer de un archivo.
   */
  public async get(storageKey: string): Promise<Buffer> {
    const targetPath = this.getAbsolutePath(storageKey);
    return fs.readFile(targetPath);
  }

  /**
   * Comprueba si el archivo existe en disco.
   */
  public async exists(storageKey: string): Promise<boolean> {
    try {
      const targetPath = this.getAbsolutePath(storageKey);
      await fs.access(targetPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Elimina un archivo de disco.
   */
  public async delete(storageKey: string): Promise<void> {
    const targetPath = this.getAbsolutePath(storageKey);
    try {
      await fs.unlink(targetPath);
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw err;
      }
    }
  }
}
