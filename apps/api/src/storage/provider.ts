export interface StoredFileResult {
  storageKey: string;
  sha256: string;
  size: number;
  mimeType: string;
  originalName: string;
}

export interface StorageProvider {
  /**
   * Guarda un archivo en el medio de almacenamiento y calcula sus metadatos de seguridad.
   */
  save(
    buffer: Buffer,
    originalName: string,
    mimeType?: string
  ): Promise<StoredFileResult>;

  /**
   * Recupera el contenido en Buffer de un archivo a partir de su storageKey.
   */
  get(storageKey: string): Promise<Buffer>;

  /**
   * Verifica la existencia de un archivo en el storage.
   */
  exists(storageKey: string): Promise<boolean>;

  /**
   * Elimina un archivo del storage.
   */
  delete(storageKey: string): Promise<void>;

  /**
   * Devuelve la ruta absoluta local del archivo (para proveedores en disco).
   */
  getAbsolutePath(storageKey: string): string;
}
